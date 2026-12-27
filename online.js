const endpoint = "wss://anma-rooms.trashtalk-hosting-0v-p.workers.dev/";
let ws,
  retry,
  attempt = 0,
  busy = false,
  timer,
  session,
  active = true,
  lastKey = "";
const escapeText = (t) =>
  String(t)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const nick = (j) => escapeText(live.players[j]?.nick || "Bot");
const validCode = (c) => /^[A-HJ-NP-Z2-9]{6}$/.test(c);
function netForm(create, code = "") {
  popup(
    create ? "创建房间" : "加入房间",
    `<form id=roomForm>
 <label>昵称 <input required maxlength=12 id=nickname placeholder="1–12 个字" value="${escapeText(read("nickname") || "")}"></label>
 ${create ? "<label>难度<select id=level>" + levels.map((t, j) => '<option value="' + j + '" ' + (j === 1 ? "selected" : "") + ">" + t + "</option>").join("") + "</select></label><label><input type=checkbox id=fill checked>空位由 Bot 补齐</label>" : '<label>房间号<input required id=code autocapitalize=characters maxlength=6 placeholder="6 位房间号" value="' + escapeText(code) + '"></label>'}
 <p id=formError></p><button class=gold>${create ? "创建" : "加入"}</button></form>`,
  );
  $("roomForm").onsubmit = (e) => {
    e.preventDefault();
    const nick = $("nickname").value.trim(),
      id = create ? "new" : $("code").value.trim().toUpperCase();
    if (!/^[\p{L}\p{N}_-]{1,12}$/u.test(nick))
      return ($("formError").textContent =
        "昵称限汉字、字母、数字、下划线和短横线");
    if (!create && !validCode(id))
      return ($("formError").textContent = "请检查房间号");
    write("nickname", nick);
    closePop();
    connect({
      id,
      nick,
      token: read("token." + id) || crypto.randomUUID(),
      level: create ? +$("level").value : 0,
      fill: create && $("fill").checked,
    });
  };
}
function returnRoom() {
  let id = read("last");
  if (validCode(id)) location.href = "?room=" + id;
}
function statusText(text) {
  $("network").hidden = false;
  $("network").textContent = text;
}
function connect(o) {
  session = o;
  active = true;
  clearTimeout(retry);
  clearTimeout(timer);
  $("home").hidden = true;
  statusText(attempt ? "正在重连…" : "正在连接…");
  let s = (ws = new WebSocket(endpoint + o.id));
  timer = setTimeout(() => s.close(), 12000);
  s.onopen = () => s.send(JSON.stringify({ action: "hello", ...o }));
  s.onmessage = (e) => {
    if (ws !== s) return;
    const d = JSON.parse(e.data);
    busy = false;
    clearTimeout(timer);
    if (d.error) {
      if (d.fatal) {
        active = false;
        s.close();
        $("home").hidden = false;
        $("board").hidden = true;
        live = null;
        if (o.resume) write("token." + o.id, "");
        statusText(d.error);
        history.replaceState(null, "", "./");
      } else statusText(d.error);
      return;
    }
    attempt = 0;
    if (!live) {
      write("last", d.code);
      write("token." + d.code, o.token);
      history.replaceState(null, "", "?room=" + d.code);
      session = { ...o, id: d.code, resume: true };
    }
    live = d;
    v = d.z;
    H = d.players.length;
    $("board").hidden = false;
    $("badge").textContent = d.code + " · " + levels[d.level];
    $("historyBtn").textContent = d.game ? "记录" : "房间";
    statusText(
      "● 在线　" +
        d.players.filter((p) => p.online).length +
        "/" +
        H +
        " 人" +
        (d.players.some((p) => !p.online) ? " · 等待掉线玩家重连" : ""),
    );
    const key = [d.match, d.game?.step, d.game?.phase.kind].join(":");
    if (d.game && lastKey === key) return;
    lastKey = key;
    if (d.game) closePop();
    renderOnline();
  };
  s.onclose = (e) => {
    if (ws !== s || !active) return;
    busy = false;
    clearTimeout(timer);
    if ([4001, 4004].includes(e.code) || attempt > 6) {
      active = false;
      statusText(
        e.code === 4001
          ? "此座位已在另一页面打开"
          : e.code === 4004
            ? "房间已过期"
            : "连接失败，请刷新页面",
      );
      $("board").hidden = false;
      $("board").innerHTML = B("回首页", "location.href='./'");
      return;
    }
    statusText("网络中断 · 正在重连…");
    retry = setTimeout(
      () => connect(session),
      Math.min(10000, 600 * 2 ** attempt++),
    );
  };
}
function sendMove(action, value) {
  if (!active || busy || ws?.readyState !== 1) return;
  busy = true;
  timer = setTimeout(() => ws.close(), 12000);
  ws.send(
    JSON.stringify({ action, value, match: live.match, step: live.game?.step }),
  );
}
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && active && session && ws?.readyState === 3)
    connect(session);
});
const link = () => location.origin + location.pathname + "?room=" + live.code;
async function copyLink() {
  try {
    await navigator.clipboard.writeText(link());
    statusText("邀请链接已复制");
  } catch {
    prompt("复制邀请链接", link());
  }
}
function people() {
  return seats
    .map(
      (j) =>
        "<div class=bar><b>" +
        name(j) +
        "</b><span>" +
        (j < H
          ? nick(j) + (v === j ? " · 我" : "") + (j === 0 ? " · 房主" : "")
          : live.fill
            ? "Bot"
            : "空位") +
        "</span><small>" +
        (j < H ? (live.players[j].online ? "在线" : "离线") : "") +
        "</small></div>",
    )
    .join("");
}
function roomMenu() {
  popup(
    "房间 " + live.code,
    people() +
      '<div class="row skins"></div>' +
      row(B("玩法", "rules()") + B("返回首页", "location.href='./'")) +
      "<small>离开后座位保留，可从首页重连。离线时牌局会等待你。</small>",
  );
  theme(themes.indexOf(document.documentElement.dataset.theme));
}
function onlineReview() {
  popup(
    "本局记录",
    people() + P[v].log.map((t) => "<p>" + t + "</p>").join(""),
  );
}
function lobby() {
  $("board").innerHTML =
    "<div class=lobby><small>扫码加入 · " +
    H +
    " / 5 人</small><h1>" +
    live.code +
    "</h1><canvas id=qr hidden></canvas>" +
    B("复制邀请链接", "copyLink()") +
    "</div>" +
    people() +
    "<div class=dock>" +
    (v === 0
      ? B(
          "开始游戏",
          "sendMove('start')",
          "gold",
          (!live.fill && H < 5) || live.players.some((p) => !p.online),
        )
      : "等待房主开始") +
    "</div>";
  function qr() {
    if ($("qr") && window.drawQR) {
      $("qr").hidden = false;
      drawQR($("qr"), link(), { width: 170, margin: 4 });
    }
  }
  if (!window.drawQR && !$("qrscript")) {
    let script = document.createElement("script");
    script.id = "qrscript";
    script.src = "qr.js";
    script.onload = qr;
    document.head.append(script);
  } else qr();
}
function renderOnline() {
  const g = live.game;
  if (!g) return lobby();
  mode(live.level);
  i = g.i;
  r = g.r;
  w = g.w;
  hard = true;
  mask = g.mask;
  P = g.publicSeats.map((s, j) => (j === v ? { ...s, ...g.mine } : s));
  T = g.answer || seats.map((j) => (j === v ? g.identity : "?")).join("");
  if (w >= 0) {
    $("board").innerHTML =
      "<h3>" +
      name(w) +
      " · " +
      nick(w) +
      " 破案成功</h3>" +
      cards(w, true) +
      (hidden
        ? "隐藏牌 " + letters.filter((x) => !T.includes(x)).join(" · ")
        : "") +
      people() +
      row(
        B("本局记录", "onlineReview()") +
          (v === 0
            ? B("再来一局", "sendMove('start')", "gold")
            : "等待房主开局"),
      );
    return;
  }
  const phase = g.phase;
  const move = (text, a, x = null, disabled = false) =>
    B(text, "sendMove('" + a + "'," + JSON.stringify(x) + ")", "", disabled);
  const label = (j) => name(j) + " · " + nick(j);
  const report = g.report;
  if (
    report &&
    read("seen." + live.code + "." + v) !== live.match + ":" + report.id
  ) {
    screen(
      "<div class=result>" +
        report.log.split("。").join("<br>") +
        "</div>" +
        B("继续", "ackReport()", "gold"),
    );
    return;
  }
  switch (phase.kind) {
    case "turn":
      return screen(
        (P[v].lock === r ? "本轮强制查验" : "轮到你了 · " + nick(v)) +
          row(
            move(P[v].k.length === 1 ? "等待" : "查验", "draw") +
              B("密谈", "netTargets()", "", !targets().length) +
              B("破案", "guessing()", "", r < 3 || P[v].lock === r),
          ),
        "turn",
      );
    case "draw":
      return screen(
        "<b class=drawn>" +
          phase.x +
          "</b> 查验谁？" +
          row(
            options(v, phase.x)
              .map((j) => move(name(j), "check", j))
              .join(""),
          ),
      );
    case "mask":
      return screen(
        "◇ 面具 · 保留或盲换都会结束行动" +
          row(move("保留", "mask", false) + move("盲换", "mask", true)),
      );
    case "vote":
      return screen(
        "<b>与 " +
          label(v === i ? phase.j : i) +
          " 密谈</b><p>选择后锁定，双方提交后同时揭晓。</p>" +
          row(move("合作", "vote", true) + move("背叛", "vote", false)),
      );
    case "locked":
      return screen("选择已锁定 · 等待密谈结果");
    case "whisper":
      return screen(label(i) + " 与 " + label(phase.j) + " 正在密谈");
    case "maskWait":
      return screen(label(i) + " 抽到了面具牌");
    default:
      return screen("等待 " + label(i) + " 行动");
  }
}
function ackReport() {
  write("seen." + live.code + "." + v, live.match + ":" + live.game.report.id);
  renderOnline();
}
function netTargets() {
  screen(
    "选择一位玩家" +
      row(
        targets()
          .map((j) =>
            B(nick(j) + " · " + name(j), "sendMove('invite'," + j + ")"),
          )
          .join("") + B("返回", "renderOnline()"),
      ),
    "pick",
  );
}
const roomId = new URLSearchParams(location.search).get("room")?.toUpperCase();
$("backRoom").hidden = !read("last") || !read("token." + read("last"));
if (validCode(roomId || "")) {
  let token = read("token." + roomId);
  if (token) connect({ id: roomId, token, resume: true });
  else netForm(false, roomId);
}
