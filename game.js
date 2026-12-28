const $ = (id) => document.getElementById(id),
  B = (s, c, k = "", d = false) =>
    '<button class="' +
    k +
    '" onclick="' +
    c +
    '" ' +
    (d ? "disabled" : "") +
    ">" +
    s +
    "</button>",
  row = (s) => "<div class=row>" + s + "</div>";
let H,
  v,
  aux = true;
function pass(a, cb) {
  freeTurn = false;
  $("board").style.paddingBottom = "";
  v = a;
  if (cb === menu) save();
  if (H == 1) return cb();
  $("board").innerHTML =
    "<section><h3>请交给 " +
    tag(a) +
    " · " +
    name(a) +
    "</h3>其他玩家请移开视线。<p><button id=reveal>查看我的手牌</button></p></section>";
  $("reveal").onclick = cb;
}
function loop() {
  while (w < 0 && i >= H) {
    let j = bot();
    if (j != null) {
      let x = share(i, j);
      if (j < H) return ask(j, x);
      trade(j, x, share(j, i));
    }
    if (w < 0) advance();
  }
  if (w >= 0) {
    removeSave();
    finishLocal();
    return;
  }
  pass(i, menu);
}
function finish() {
  if (w < 0) advance();
  loop();
}
function cards(a, end = false) {
  return (
    "<div class=cards>" +
    seats
      .map(
        (j) =>
          '<div class="card ' +
          (a == j ? "mine" : "") +
          '">' +
          tag(j) +
          "<strong>" +
          (end || a == j ? T[j] : "?") +
          "</strong>" +
          (end ? roleCode(T[j]) : j < H ? "真人" : "BOT") +
          "</div>",
      )
      .join("") +
    "</div>"
  );
}
const themes = ["casino", "swiss", "noir"],
  titles = ["午夜牌桌", "瑞士极简", "谍影档案"],
  names = ["Midnight Casino", "Swiss Logic", "Noir Intelligence"],
  levels = ["经典", "困难 I", "困难 II", "专家"];
function read(k) {
  try {
    return localStorage.getItem("anma7." + k);
  } catch {
    return null;
  }
}
function write(k, x) {
  try {
    localStorage.setItem("anma7." + k, x);
  } catch {}
}
function theme(n) {
  if (n < 0) n = 0;
  document.documentElement.dataset.theme = themes[n];
  write("theme", themes[n]);
  $("themeLabel").textContent =
    names[n] + "　/　" + levels[$("rule").selectedIndex];
  document
    .querySelectorAll(".skins")
    .forEach(
      (el) =>
        (el.innerHTML = titles
          .map((s, j) => B(s, "theme(" + j + ")", j == n ? "on" : ""))
          .join("")),
    );
}
function closePop() {
  $("pop").close();
}
function popup(title, html = "", part = "") {
  $("pop").classList.remove("drawer");
  $("titlebar").textContent = title;
  $("content").innerHTML = html;
  for (let id of ["config", "guide"]) $(id).hidden = part != id;
  if (!$("pop").open) $("pop").showModal();
  $("pop").scrollTop = 0;
}
function setup() {
  popup("新建牌局", "", "config");
}
function rules() {
  briefing();
  popup("玩法", "", "guide");
}
let live = null;
function settings() {
  if (live) return roomMenu();
  popup(
    "菜单",
    '<div class="nav">' +
      B("玩法", "rules()") +
      B("本地多人 / 难度", "setup()") +
      ($("home").hidden ? B("回到首页", "location.reload()") : "") +
      preferences() +
      "</div>",
  );
  $("pop").classList.add("drawer");
  theme(themes.indexOf(document.documentElement.dataset.theme));
}
function historyView() {
  if (live && !live.game) return roomMenu();
  if (live && w >= 0) return onlineReview();
  if (!$("home").hidden) return rules();
  if (w >= 0) return review();
  if ($("reveal")) return rules();
  popup(
    name(v) + " · 情报记录",
    "<div class=logs>" + journal(P[v].log) + "</div>" || "暂无记录",
  );
}
function review() {
  popup(
    "终局复盘",
    P.map(
      (p, j) =>
        "<details><summary>" +
        tag(j) +
        " · " +
        name(j) +
        "　" +
        T[j] +
        "　" +
        (j < H ? "真人" : types[p.type]) +
        "</summary>" +
        journal(p.log.slice().reverse()) +
        "</details>",
    ).join(""),
  );
}
function save(inv = null) {
  write(
    "state",
    JSON.stringify(
      {
        localRoom,
        startedAt,
        seed,
        H,
        T,
        P,
        r,
        i,
        mask,
        countdown,
        inv,
        aux,
        d: expert ? 3 : hidden,
      },
      (k, x) => (x instanceof Set ? [...x] : x),
    ),
  );
}
function removeSave() {
  write("state", "");
}
function enter() {
  closePop();
  $("home").hidden = true;
  $("board").hidden = false;
  $("historyBtn").textContent = "记录";
  $("badge").textContent = "暗码 · " + levels[expert ? 3 : hidden];
  scrollTo(0, 0);
}
function restore() {
  let o = JSON.parse(read("state"));
  localRoom = o.localRoom || { match: 0 };
  startedAt = o.startedAt || Date.now();
  mode(o.d);
  ({ seed, H, T, P, r, i, mask, countdown, aux } = o);
  P.forEach((p) => {
    if (p.pre) p.pre = new Set(p.pre);
  });
  stats = [0, 0, 0, 0, 0];
  old = false;
  w = -1;
  $("hum").value = H;
  $("rule").selectedIndex = o.d;
  enter();
  if (o.inv) ask(...o.inv);
  else loop();
}
function launch(n) {
  if (
    read("state") &&
    !confirm(
      en
        ? "Replace your unfinished game?"
        : "重新发牌将替换未完成的牌局，继续吗？",
    )
  )
    return;
  localRoom = { match: 0 };
  if (n) $("hum").value = n;
  start();
}
function start() {
  startedAt = Date.now();
  lastEvidence.clear();
  seed = Date.now() >>> 0;
  H = +$("hum").value;
  mode($("rule").selectedIndex);
  init();
  write("difficulty", $("rule").selectedIndex);
  enter();
  loop();
}
let freeTurn = false,
  lastEvidence = new Map();
const dockSize =
  typeof ResizeObserver === "undefined"
    ? null
    : new ResizeObserver((entries) => {
        for (const { target } of entries)
          if (target.isConnected)
            $("board").style.paddingBottom = target.offsetHeight + 18 + "px";
      });
function playerStatus(a) {
  if (a === v) return H === 1 && !live ? name(a) : "本人";
  if (P[a].lock === r) return "冷却";
  if (P[a].used === r) return "已谈";
  if (mask?.a === a) return "面具";
  if (freeTurn && targets().includes(a)) return "可邀";
  return name(a);
}
function playerPanel(a) {
  let p = P[v],
    past = p.m[a],
    canInvite = freeTurn && v === i && targets().includes(a);
  let facts = p.f.filter((f) => f[0] === a);
  let options = letters.filter((x) => p.k.some((s) => s[a] === x));
  let details = [
    aux ? "候选身份　" + options.join(" · ") : "手动推理中",
    mask?.a === a ? "R" + mask.r + " 获得面具，选择保密" : "",
    P[a].lock === r ? "本轮破案冷却" : "",
    P[a].used === r ? "本轮已参加密谈" : "",
    a === v
      ? ""
      : past === undefined
        ? "你们还没有密谈过"
        : "上次和你密谈时，对方选择了" + (past ? "合作" : "背叛"),
    ...facts.map((f) => intel(note(f))),
    ...(p.history || [])
      .filter((f) => f[0] === a)
      .map((f) => "面具前 · " + intel(desc(f))),
  ].filter(Boolean);
  popup(
    name(a) + " · " + (a === v ? "你" : a < H ? "真人" : "Bot"),
    "<div class=logs>" +
      tag(a) +
      details.map((t) => "<p>" + t + "</p>").join("") +
      "</div>" +
      (canInvite
        ? B("邀请 " + tag(a) + " 密谈", "inviteFromPanel(" + a + ")", "gold")
        : ""),
  );
}
function inviteFromPanel(a) {
  if (!freeTurn || v !== i || !targets().includes(a)) return;
  closePop();
  if (live) return sendMove("invite", a);
  offer(a);
}
function screen(s, stage = "action") {
  const entering = !$("matrix");
  const newTurn =
    stage === "turn" && $("board").dataset.turn !== [r, i, v].join("/");
  if (stage === "turn") $("board").dataset.turn = [r, i, v].join("/");
  freeTurn = stage === "turn";
  let p = P[v],
    event = mask
      ? "◇ R" + mask.r + " · " + name(mask.a) + " 抽到面具"
      : expert
        ? "◇ 面具待抽"
        : "";
  let latest = intel(p.log[0]) || "点玩家查看情报，点格子追溯证据。";
  $("board").innerHTML = `
 <div class="status"><span>第 <strong>${String(r).padStart(2, "0")}</strong> 轮</span><small>${event}</small><span>${name(v)} · 我 <em>${T[v]} ${roleCode(T[v])}</em></span></div>
 <div class=bar><b>推理手册</b><label><input type=checkbox ${aux ? "checked" : ""} onchange="aux=this.checked;grid()">自动推理</label></div>
 <div id=matrix></div>
 <button class=brief onclick="historyView()"><small>最近记录　↗</small><span>${latest}</span></button>
 <div id=dock class="dock ${stage}" aria-live=polite>${s}</div>`;
  dockSize?.disconnect();
  dockSize?.observe($("dock"));
  grid();
  scrollTo(0, 0);
  let m = $("matrix");
  if (newTurn) $("dock").classList.add("justArrived");
  if (entering) m.classList.add("entering");
  m.onclick = (e) => {
    let cell = e.target.closest("td,th");
    if (!cell) return;
    let a = cell.parentElement.rowIndex - 1,
      x = cell.cellIndex - 1;
    m.querySelectorAll("td,th").forEach((t) =>
      t.classList.toggle(
        "lit",
        (a >= 0 && t.parentElement.rowIndex == a + 1) ||
          (x >= 0 && t.cellIndex == x + 1),
      ),
    );
    if (a >= 0 && x < 0) return playerPanel(a);
    if (a < 0 || x < 0) return;
    let fs = p.f.filter((f) => f[0] == a && f[1] == letters[x]),
      hist = (p.history || []).filter((f) => f[0] == a && f[1] == letters[x]);
    popup(
      name(a) + " · " + letters[x] + " " + alias(letters[x]),
      "<p>" +
        (fs.map((f) => intel(note(f))).join(" / ") ||
          (cell.textContent == "·"
            ? "暂无直接记录"
            : "由其他证据推导或来自历史记录")) +
        "</p>" +
        hist.map((f) => "<p>面具前 · " + intel(note(f)) + "</p>").join(""),
    );
  };
  const prev = lastEvidence.get(v) || new Set();
  for (const f of p.f)
    if (!prev.has(String(f)) && f[0] !== v)
      m.querySelector("table").rows[f[0] + 1].cells[
        letters.indexOf(f[1]) + 1
      ].classList.add("fresh");
  lastEvidence.set(v, new Set(p.f.map(String)));
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden && !live && H > 1 && w < 0 && !$("veil").open)
    $("veil").showModal();
});
function grid() {
  drawGrid();
  if (live && w < 0)
    $("matrix").querySelector("table").rows[i + 1].classList.add("acting");
  const table = $("matrix").querySelector("table");
  table.className = "size" + letters.length;
  for (const a of seats) {
    let th = table.rows[a + 1].cells[0];
    th.innerHTML = B(
      tag(a) + "<small>" + playerStatus(a) + "</small>",
      "void 0",
      a === v ? "self" : "",
    );
    th.firstChild.setAttribute(
      "aria-label",
      name(a) + " " + playerStatus(a) + "，查看详情",
    );
  }

  $("matrix")
    .querySelectorAll("td")
    .forEach((t) => {
      let btn = document.createElement("button");
      btn.textContent = t.textContent;
      btn.setAttribute(
        "aria-label",
        name(t.parentElement.rowIndex - 1) +
          " " +
          letters[t.cellIndex - 1] +
          " " +
          t.textContent,
      );
      t.replaceChildren(btn);
    });
}
function drawGrid() {
  let p = P[v];
  $("matrix").innerHTML =
    (hidden && aux
      ? "<p>隐藏牌候选　<b>" +
        letters.filter((x) => p.k.some((s) => !s.includes(x))).join(" · ") +
        "</b></p>"
      : "") +
    "<small>" +
    (aux ? "剩 " + p.k.length + " 种排列" : "只显示直接证据") +
    "　✓ 确认　× 排除　· 未知</small><table><tr><th>席位</th>" +
    letters.map((x) => "<th>" + x + "</th>").join("") +
    "</tr>" +
    seats
      .map(
        (j) =>
          "<tr><th>" +
          name(j) +
          "</th>" +
          letters
            .map((x) => {
              let hist = p.history?.find((z) => z[0] == j && z[1] == x),
                f = p.f.find((z) => z[0] == j && z[1] == x),
                a = aux
                  ? p.k.filter((s) => s[j] == x).length / p.k.length
                  : f
                    ? +f[2]
                    : 0.5;
              return a == 1
                ? "<td class=y>✓</td>"
                : a == 0
                  ? "<td class=n>×</td>"
                  : hist
                    ? '<td style="color:#ffbb70;background:#523b27">' +
                      (hist[2] ? "✓" : "×") +
                      "</td>"
                    : "<td>·</td>";
            })
            .join("") +
          "</tr>",
      )
      .join("") +
    "</table>" +
    (mask
      ? '<p class="oldHint">橙色为面具前记录，仅供参考。' +
        (p.history.map((f) => intel(desc(f))).join("、") || "暂无旧记录") +
        "</p>"
      : "") +
    (p.bad.length ? "已猜错 " + p.bad.join(" / ") : "");
}
function menu() {
  if (live) return renderOnline();
  let lock = P[i].lock == r;
  screen(
    (lock
      ? "本轮强制查验，无可查身份则等待。"
      : r == 1
        ? "你是 " + T[i] + "。先查验一位玩家。"
        : r == 2
          ? "密谈已开放，下轮可破案。"
          : "抢先交出完整排列。") +
      row(
        B(P[i].k.length == 1 ? "等待" : "抽牌查验", "investigate()", "gold") +
          B(r < 2 ? "密谈 R2" : "密谈", "choose()", "", !targets().length) +
          B(r < 3 ? "破案 R3" : "破案", "guessing()", "", r < 3 || lock),
      ),
    "turn",
  );
}
function maskPrompt(keep, swap) {
  return (
    "<b>◇ 面具 · 现在换身份吗？</b><p>盲换会把你的身份与桌上的暗牌交换。面具仅限本次使用，选完即结束行动。</p><small>其他人只知道你抽到了面具。</small>" +
    row(B("不换身份", keep) + B("盲换身份", swap))
  );
}
function investigate() {
  if (hit())
    return screen(maskPrompt("resolveMask(false)", "resolveMask(true)"));
  let x = draw();
  if (!x) return finish();
  screen(
    '<b class="drawn">' +
      x +
      "</b> " +
      roleCode(x) +
      " 查验谁持有这张牌？" +
      row(
        options(i, x)
          .map((a) => B(tag(a), "inspect(" + a + ",'" + x + "')"))
          .join(""),
      ),
  );
}
function resolveMask(take) {
  change(take);
  screen(
    "你的身份为 " +
      T[i] +
      "。选择已锁定。" +
      row(B("结束回合", "finish()", "gold")),
  );
}
function inspect(a, x) {
  check(a, x);
  screen(
    '<span class="result">' +
      intel(P[i].log[0]) +
      "</span>" +
      row(B("结束回合", "finish()", "gold")),
  );
}
function choose() {
  screen(
    "选择一名本轮尚未密谈的玩家。" +
      row(
        targets()
          .map((j) =>
            B(
              tag(j) +
                (P[i].m[j] === undefined
                  ? ""
                  : P[i].m[j]
                    ? " · 上次合作"
                    : " · 上次背叛"),
              "offer(" + j + ")",
            ),
          )
          .join("") + B("返回", "menu()"),
      ),
    "pick",
  );
}
function decision(j, cb) {
  screen(
    (v == i ? "你发起" : "你受邀") +
      " · 与 " +
      tag(j) +
      " 密谈。双合作发起者最多收 2 条，受邀者最多收 1 条。单方背叛者最多收 2 条。可能收到已知情报。双背叛将" +
      (old ? "互曝身份。" : "各自向随机旁观者泄密。") +
      row("<button id=yes>合作</button><button id=no>背叛</button>"),
  );
  $("yes").onclick = () => cb(true);
  $("no").onclick = () => cb(false);
}
function offer(j) {
  if (j < H) decision(j, (x) => ask(j, x));
  else {
    let y = share(j, i);
    decision(j, (x) => {
      trade(j, x, y);
      receipt();
    });
  }
}
function ask(j, x) {
  save([j, x]);
  pass(j, () =>
    decision(i, (y) => {
      trade(j, x, y);
      receipt(i < H ? () => pass(i, () => receipt()) : finish);
    }),
  );
}
function receipt(cb = finish) {
  screen(
    "<div class=result>" +
      intel(P[v].log[0], true) +
      "</div>" +
      "<button id=done>确认并继续</button>",
  );
  $("done").onclick = cb;
}
let picks, slot, fixed;
function guessing() {
  let k = P[i].k;
  fixed = seats.map((a) => (k.every((t) => t[a] == k[0][a]) ? k[0][a] : ""));
  picks = fixed.slice();
  slot = picks.indexOf("");
  renderGuess();
}
function edit(a) {
  slot = a;
  picks[a] = "";
  renderGuess();
}
function assign(x) {
  picks[slot] = x;
  slot = picks.indexOf("");
  renderGuess();
}
function renderGuess() {
  let valid = P[i].k.includes(picks.join("")) && slot < 0;
  screen(
    row(
      picks
        .map((x, a) =>
          B(
            tag(a) + (x || "?"),
            "edit(" + a + ")",
            slot == a ? "gold" : "",
            !!fixed[a],
          ),
        )
        .join(""),
    ) +
      (slot >= 0
        ? row(
            letters
              .filter((x) => !picks.includes(x))
              .map((x) => B(x, "assign('" + x + "')"))
              .join(""),
          )
        : valid
          ? ""
          : "<p>与证据冲突，点选身份修改。</p>") +
      row(
        B("返回", "menu()") +
          B("提交 " + picks.join(""), "submitAnswer()", "gold", !valid),
      ),
  );
}
function submitAnswer() {
  if (live) return sendMove("solve", picks.join(""));
  if (!P[i].k.includes(picks.join(""))) return;
  solve(picks.join(""));
  if (w >= 0) finish();
  else
    screen(
      "猜错了。下一轮只能查验，不能密谈或破案。" + row(B("继续", "finish()")),
    );
}
$("themes").classList.add("skins");
$("rule").selectedIndex = Number(read("difficulty") || 0);
theme(
  themes.indexOf(
    new URLSearchParams(location.search).get("theme") || read("theme"),
  ),
);
$("resume").hidden = !read("state");
