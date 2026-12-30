const endpoint = "wss://anma-rooms.trashtalk-hosting-0v-p.workers.dev/";
let viewingResults = false;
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
const nick = (j) => tag(j);
const validCode = (c) => /^[A-HJ-NP-Z2-9]{6}$/.test(c);
function netForm(create, code = "") {
  popup(
    create ? "创建房间" : "加入房间",
    `<form id=roomForm>
 <label>昵称 <input required maxlength=12 id=nickname placeholder="1–12 个字" aria-describedby=nickHelp value="${escapeText(read("nickname") || "")}"></label><small id=nickHelp>${pairText("可用汉字、字母、数字、_ 和 -", "Letters, numbers, _ and - only")}</small>
 ${create ? "<label class=autoOption>空位由 Bot 补齐<input type=checkbox id=fill role=switch checked></label><label class=autoOption>自动托管<input id=timed type=checkbox role=switch aria-describedby=autoHelp checked onchange='autoHelpText()'></label><small id=autoHelp aria-live=polite></small>" : '<label>房间号<input required id=code autocapitalize=characters maxlength=6 placeholder="6 位房间号" value="' + escapeText(code) + '"></label>'}
 <p id=formError></p><button class=gold>${create ? "创建" : "加入"}</button></form><button class="formLanguage langSwitch" onclick="switchLang()">切换语言</button>`,
  );
  if (create) autoHelpText();
  const field = !$("nickname").value
    ? $("nickname")
    : !create && !code
      ? $("code")
      : null;
  $("nickname").enterKeyHint = field && !create && !code ? "next" : "go";
  if (!create) $("code").enterKeyHint = "go";
  field?.focus({ preventScroll: true });
  $("nickname").onkeydown = (e) => {
    if (e.key === "Enter" && !e.isComposing && !create && !$("code").value) {
      e.preventDefault();
      $("code").focus();
    }
  };
  $("roomForm").onsubmit = (e) => {
    e.preventDefault();
    const nick = $("nickname").value.trim(),
      id = create ? "new" : $("code").value.trim().toUpperCase();
    if (!/^[\p{L}\p{N}_-]{1,12}$/u.test(nick))
      return ($("formError").innerHTML = pairText(
        "昵称只能用汉字、字母、数字、_ 和 -",
        "Use letters, numbers, _ and - only",
      ));
    if (!create && !validCode(id))
      return ($("formError").textContent = "请检查房间号");
    write("nickname", nick);
    closePop();
    connect({
      id,
      nick,
      token: read("token." + id) || crypto.randomUUID(),
      level: 3,
      timed: create && $("timed").checked,
      fill: create && $("fill").checked,
    });
  };
}
function autoHelpText() {
  $("autoHelp").textContent = $("timed").checked
    ? "行动 60 秒 · 密谈 30 秒"
    : "不限时，断线后等待重连。";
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
        if (o.resume) {
          write("token." + o.id, "");
          if (read("last") === o.id) {
            write("last", "");
            $("backRoom").hidden = true;
          }
        }
        statusText(d.error);
        history.replaceState(null, "", "./");
        // A failed join keeps the nickname and the code for another try.
        if (!o.resume && o.id !== "new") {
          $("network").hidden = true;
          netForm(false, o.id);
          $("formError").textContent = d.error;
        }
      } else {
        statusText(d.error);
        // A refused request must not leave an optimistic button behind.
        readyPulse = false;
        resultsDock();
      }
      return;
    }
    // A new result waits for the one on show to be read.
    if (live && holdUpdate(d, () => s.onmessage(e))) return;
    $("board").inert = false;
    attempt = 0;
    if (!live) {
      write("last", d.code);
      write("token." + d.code, o.token);
      history.replaceState(null, "", "?room=" + d.code);
      session = { ...o, id: d.code, resume: true };
    }
    let previous = live;
    live = d;
    clockOffset = Date.now() - d.now;
    if (previous?.match !== d.match) lastEvidence.clear();
    v = d.z;
    H = d.players.length;
    $("board").hidden = false;
    if (d.game?.w < 0)
      $("badge").innerHTML = pairText(
        "第 " + d.game.r + " 轮",
        "Round " + d.game.r,
      );
    else $("badge").textContent = d.code;
    $("historyBtn").textContent = "房间";
    // The screen is drawn after this, so relabel once it is.
    queueMicrotask(labelHeader);
    statusText(
      "● 在线　" +
        d.players.filter((p) => p.online).length +
        "/" +
        H +
        " 人" +
        (d.game?.w < 0 && d.players.some((p) => !p.online && !p.out)
          ? d.timed
            ? " · 离线 30 秒后托管"
            : " · 等待重连"
          : ""),
    );
    if (d.game?.w >= 0 || (d.game && d.players.every((p) => p.online || p.out)))
      $("network").hidden = true;
    const key = [d.match, d.game?.step, d.game?.phase.kind].join(":");
    if (previous?.match !== d.match || !d.game || !d.players[v].ready)
      viewingResults = false;
    if (
      d.game?.w >= 0 &&
      previous?.players[previous.z]?.ready &&
      !d.players[v].ready
    )
      lastKey = "";
    if (d.game?.w >= 0 && d.players[v].ready && !viewingResults) {
      lastKey = key;
      if (!document.querySelector(".guestRoom")) closePop();
      return renderOnline();
    }
    if (
      d.game &&
      lastKey === key &&
      (d.host === previous?.host || d.game.w >= 0)
    ) {
      if (d.game.w >= 0 && $("standings")) {
        finalState.leaders = d.leaders;
        // Reconnects, host changes and reseating all land here. Redraw from
        // what the server says, never from what was tapped.
        resultsDock();
        return;
      }
      updateTimer();
      return;
    }
    lastKey = key;
    if (d.game || previous?.game) {
      const dialog = $("pop");
      if (
        dialog.open &&
        dialog.dataset.panel === "guide" &&
        !previous?.game &&
        d.game?.w < 0
      )
        readingNotice(false, true);
      else if (dialog.open && dialog.dataset.panel === "settings")
        updateSettingsNotice();
      else if (!keepReading(dialog, previous, d)) {
        if (
          dialog.open &&
          ["guide", "journal", "seat", "evidence"].includes(
            dialog.dataset.panel,
          ) &&
          d.game?.w < 0 &&
          (d.game.phase.kind === "vote" || d.game.i === v)
        )
          readingNotice(d.game.phase.kind === "vote");
        else closePop();
      }
    }
    if (d.game) {
      w = d.game.w;
    }
    onlineVerdict(previous, d);
    renderOnline();
    updateTimer();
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
      if (e.code === 4004) {
        write("last", "");
        write("token." + o.id, "");
      }
      $("board").hidden = false;
      $("board").inert = false;
      $("board").innerHTML = B("返回首页", "location.href='./'");
      return;
    }
    $("board").inert = true;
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
    // Clipboard access was refused. Show the link so it can be copied by hand.
    popup(
      en ? "Copy invite link" : "复制邀请链接",
      '<input class=linkField readonly aria-label="' +
        (en ? "Invite link" : "邀请链接") +
        '" value="' +
        escapeText(link()) +
        '" onfocus="this.select()">',
      "link",
    );
  }
}
// One roster row for the first room, the waiting room and the room sheet.
function people() {
  const t = pairText;
  return seats
    .map((j) => {
      if (j >= H)
        return (
          '<div class="bar seat vacant"><strong><i class=seatMark aria-hidden=true>·</i>' +
          (live.fill ? t("电脑", "Bot") : t("空位", "Open seat")) +
          "</strong><span></span></div>"
        );
      const p = live.players[j];
      return (
        '<div class="bar seat" data-ready="' +
        !!p.online +
        '"><strong><i class=seatMark aria-hidden=true translate=no>' +
        escapeText(Array.from(person(j))[0].toUpperCase()) +
        "</i>" +
        tag(j) +
        " <small>" +
        (v === j ? t("· 你", "· You") : "") +
        " " +
        (j === live.host ? t("· 房主", "· Host") : "") +
        "</small></strong><span>" +
        (p.online
          ? t("在线", "Online")
          : p.out
            ? t("托管", "Auto")
            : !live.game
              ? "<span data-away=" + j + ">" + offlineLabel(j) + "</span>"
              : t("离线", "Offline")) +
        "</span></div>"
      );
    })
    .join("");
}
function offlineLabel(j) {
  const p = live.players[j];
  if (!p.away || p.out) return "";
  const elapsed = (Date.now() - clockOffset - p.away) / 1000;
  const status =
    elapsed < 30
      ? pairText("重连中", "Reconnecting")
      : pairText("离线", "Offline");
  if (v !== live.host || j === v) return status;
  return elapsed < 60
    ? status + " · " + Math.ceil(60 - elapsed) + "s"
    : B(
        pairText("移除离线席位", "Remove offline"),
        "removeOffline(" + j + "," + p.away + ")",
        "removeSeat",
      );
}
function removeOffline(seat, away, sure = false) {
  if (!sure)
    return askFirst(
      en ? "Remove this player?" : "移除这位玩家？",
      tag(seat) +
        pairText(
          " 已离线超过一分钟。移除后席位空出。",
          " has been offline for over a minute. Their seat will open up.",
        ),
      pairText("移除", "Remove"),
      "removeOffline(" + seat + "," + away + ",true)",
    );
  closePop();
  sendMove("removeOffline", { seat, away });
}
setInterval(() => {
  document.querySelectorAll("[data-away]").forEach((el) => {
    const j = +el.dataset.away;
    if (!live?.players[j]?.away || el.querySelector("button")) return;
    el.innerHTML = offlineLabel(j);
  });
}, 1000);
function previousResult() {
  viewingResults = true;
  renderOnline();
}
// One reading of the rematch state for the waiting room and the results dock.
function roomState() {
  const roster = live.players.flatMap((p, j) => (p.out ? [] : [j]));
  const ok = (j) => live.players[j].online && live.players[j].ready;
  const ready = roster.filter(ok).length;
  return {
    roster,
    ok,
    ready,
    left: roster.length - ready,
    host: live.host === v,
    invite: !live.fill && roster.length < 5,
    away: roster.find((j) => !live.players[j].online),
  };
}
function startLabel({ left, invite }) {
  return left
    ? pairText("等待另外 " + left + " 人", "Waiting for " + left + " more")
    : invite
      ? pairText("邀请补位", "Invite players")
      : live.fill && roomState().roster.length < 5
        ? pairText(
            "开始下一局 · " + (5 - roomState().roster.length) + " 位电脑",
            "Start with " +
              (5 - roomState().roster.length) +
              (roomState().roster.length === 4 ? " bot" : " bots"),
          )
        : pairText("开始下一局", "Start next game");
}
let readyPulse = false;
function readyUp(btn) {
  if (!active || busy || ws?.readyState !== 1) return;
  btn.disabled = true;
  btn.innerHTML = "✓ " + pairText("已准备", "Ready");
  readyPulse = true;
  sendMove("ready");
}
// Shown under the tickets when a ready player goes back to read the last game.
function readyDock() {
  const el = document.querySelector(".finish + .dock .readyButtons");
  if (!el) return;
  const s = roomState(),
    t = pairText;
  const back = t("返回等待室", "Back to waiting room");
  // The state rides inside the button so the dock stays two rows tall.
  el.innerHTML =
    s.host && !s.left
      ? row(
          B(back, "guestRoom()") +
            B(startLabel(s), "sendMove('start')", "gold"),
        )
      : B(
          back +
            '<small class="readyAction" role=status>✓ ' +
            t("已准备", "Ready") +
            " · " +
            (s.left
              ? t(
                  "等待另外 " + s.left + " 人",
                  "waiting for " + s.left + " more",
                )
              : s.invite
                ? t("等待补位", "waiting for players")
                : t("等待房主开始", "waiting for the host")) +
            "</small>",
          "guestRoom()",
          "gold",
        );
}
function guestRoom() {
  viewingResults = false;
  const t = pairText,
    state = roomState(),
    { roster, ok, ready, left, host, invite, away } = state;
  const old = document.querySelector(".guestRoom");
  const before = [...document.querySelectorAll(".guestRoom .seat")].map(
    (x) => x.dataset.ready,
  );
  const arrived = readyPulse;
  readyPulse = false;
  const notice =
    away != null
      ? t("正在等待 ", "Waiting for ") +
        tag(away) +
        t(" 重新连接。", " to reconnect.")
      : left
        ? host
          ? t(
              "全员准备后，由你开始下一局。",
              "You start once everyone is ready.",
            )
          : t(
              "全员准备后，等待房主开始。",
              "The host starts once everyone is ready.",
            )
        : invite
          ? t("还需要邀请玩家补位。", "Invite players to fill the open seats.")
          : host
            ? t("所有人已就绪。", "Everyone is ready.")
            : t(
                "所有人已就绪，等待房主开始。",
                "Everyone is ready. Waiting for the host.",
              );
  $("board").innerHTML = `<section class=guestRoom>
 <div class=bar><h2>${t("下一局", "Next game")}</h2><strong role=status>${ready} / ${roster.length} ${t("人已准备", "ready")}</strong></div>
 <div class=readyTrack aria-hidden=true>${roster.map((j) => '<i class="' + (ok(j) ? "lit" : "") + '"></i>').join("")}</div>
 <p class=roomNotice role=status>${notice}</p>
 <div class="sixRow shuffle" aria-hidden=true>${[..."ABCDEF"].map((x) => animal(x)).join("")}</div>
 <small class=roomAside>${t("六个代号正在重新分发。上一局对上的，全部作废。", "Six codenames are being dealt again. Whatever you worked out is void.")}</small>
 ${roster
   .map((j, k) => {
     const p = live.players[j],
       fresh = ok(j) && (before[k] === "false" || (arrived && j === v));
     return `<div class="bar seat ${fresh ? "justReady" : ""}" data-ready="${ok(j)}"><strong><i class=seatMark aria-hidden=true translate=no>${escapeText(Array.from(person(j))[0].toUpperCase())}</i>${tag(j)} <small>${v === j ? t("· 你", "· You") : ""} ${j === live.host ? t("· 房主", "· Host") : ""}</small></strong><span ${p.online ? "" : "data-away=" + j}>${!p.online ? offlineLabel(j) : p.ready ? "✓ " + t("已准备", "Ready") + (v === j && host ? B(t("取消", "Undo"), "sendMove('ready',false)", "undoReady") : "") : t("未准备", "Not ready")}</span></div>`;
   })
   .join("")}
 ${roster.length < 5 ? `<p>${invite ? t("等待补位", "Open seats") : t("电脑补位", "Bots")} × ${5 - roster.length}</p>` : ""}
 <button class=lastMatch onclick="previousResult()"><span>${t("查看上局结果", "Last game")}<small>${tag(w)}${t(" 先猜中，用了 " + r + " 轮。", " guessed it first, in " + r + " rounds.")}</small></span> <span>›</span></button>
</section>
 <div class=dock>${row(B(t("退出房间", "Leave room"), "exitRoom()") + (host ? B(startLabel(state), "sendMove('start')", "gold", !!left) : B(t("取消准备", "Undo ready"), "sendMove('ready',false)", "undoReady")))}</div>`;
  labelHeader();
  if (!old) scrollTo(0, 0);
}
function roomMenu() {
  popup(
    "房间 " + live.code,
    people() +
      '<details class="roomRanks"><summary>房间排行</summary>' +
      ladder(live.leaders) +
      "</details>" +
      "<small>" +
      (live.timed
        ? "自动托管已开。行动限时 60 秒，密谈限时 30 秒。超时或掉线满 30 秒，电脑代打。"
        : "自动托管已关。不限时。掉线后全桌会等你回来。") +
      "主动离开立即托管。房主离线 60 秒后移交。</small>" +
      B("退出房间", "exitRoom()", "leave"),
    "room",
  );
}
function onlineReview() {
  popup("本局记录", people() + journal(P[v].log));
}
function lobby() {
  const oldSeats = Array.from(
    document.querySelectorAll(".lobby ~ .seat"),
    (el) => el.textContent,
  );
  $("board").innerHTML =
    "<div class=lobby><small>扫码加入 · " +
    H +
    " / 5 人</small><h1 onclick=copyLink() tabindex=0 role=button onkeydown=\"if(event.key==='Enter')copyLink()\">" +
    live.code +
    "</h1><canvas id=qr role=button tabindex=0 onclick=zoomQR() aria-label=放大二维码 hidden></canvas>" +
    B("复制邀请链接", "copyLink()") +
    B(
      read("lesson")
        ? pairText("继续教学 →", "Resume walkthrough →")
        : pairText("第一次玩？学玩法 →", "First time? Learn to play →"),
      "rules()",
      "learnRoom",
    ) +
    "</div>" +
    people() +
    "<div class=dock><small>" +
    // The start button already says how many bots sit in.
    (H === 5 ? "席位已满 · " : live.fill ? "" : "需要 5 人全部在线 · ") +
    (live.timed ? "自动托管已开" : "自动托管已关") +
    "</small>" +
    (v === live.host
      ? B(
          // Say how many bots will sit in, so nobody starts before friends arrive.
          live.fill && H < 5
            ? pairText(
                "开始游戏 · " + (5 - H) + " 位电脑",
                "Start with " + (5 - H) + (H === 4 ? " bot" : " bots"),
              )
            : pairText("开始游戏", "Start game"),
          "sendMove('start')",
          "gold",
          !live.fill && (H < 5 || live.players.some((p) => !p.online)),
        )
      : "<div class=pending>等待房主开始</div>") +
    "</div>";
  document.querySelectorAll(".lobby ~ .seat").forEach((el, j) => {
    el.classList.toggle(
      "joined",
      !!oldSeats.length && oldSeats[j] !== el.textContent,
    );
    el.classList.toggle("present", !!live.players[j]?.online);
  });
  $("board").classList.toggle("refreshing", !!oldSeats.length);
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
  $("board").classList.remove("refreshing");
  mode(live.level);
  i = g.i;
  r = g.r;
  w = g.w;
  mask = g.mask;
  P = g.publicSeats.map((s, j) => (j === v ? { ...s, ...g.mine } : s));
  T = g.answer || seats.map((j) => (j === v ? g.identity : "?")).join("");
  if (w >= 0 && live.players[v].ready && !viewingResults) return guestRoom();
  if (w >= 0 && live.results)
    return showResults(live.results, live.leaders, live.elapsed);
  if (w >= 0) {
    $("board").innerHTML =
      "<h3>" +
      name(w) +
      " · " +
      nick(w) +
      " 破案成功</h3>" +
      cards(w, true) +
      (hidden
        ? "无人认领 " + letters.filter((x) => !T.includes(x)).join(" · ")
        : "") +
      people() +
      row(
        B("本局记录", "onlineReview()") +
          B("再来一局", "sendMove('ready')", "gold"),
      );
    return;
  }
  const phase = g.phase;
  const move = (text, a, x = null, disabled = false) =>
    B(text, "sendMove('" + a + "'," + JSON.stringify(x) + ")", "", disabled);
  const label = (j) => nick(j);
  switch (phase.kind) {
    case "turn":
      return turnPanel("sendMove('draw',null)", "netTargets()");
    case "draw":
      return checkTargets(phase.x, (j) => "sendMove('check'," + j + ")");
    case "mask":
      return checkDecision(
        maskPrompt("sendMove('mask',false)", "sendMove('mask',true)"),
        true,
      );
    case "vote":
      return screen(
        whisperPrompt(
          label(v === i ? phase.j : i),
          v === i,
          lastTrade(v === i ? phase.j : i),
        ) + row(move("合作", "vote", true) + move("背叛", "vote", false)),
      );
    case "locked":
      return screen(
        "<div class=sealed aria-hidden=true><i>◇</i><i>◇</i></div><div class=pending>已锁定 · 等待 " +
          label(v === i ? phase.j : i) +
          " 选择</div><small>双方提交后同时揭晓。</small>",
      );
    case "whisper":
      return waitBoard(
        label(i) +
          pairText(" 与 ", " and ") +
          label(phase.j) +
          pairText(" 正在密谈", " are whispering"),
      );
    case "maskWait":
      return waitBoard(label(i) + " 抽到了面具牌");
    default:
      return waitBoard("等待 " + label(i) + " 行动");
  }
}
function waitBoard(title) {
  const distance = (v - i + 5) % 5;
  const tip =
    distance === 1
      ? pairText("下一位是你", "You’re next")
      : pairText(
          "还有 " + distance + " 人行动，轮到你",
          "Your turn in " + distance + " turns",
        );
  screen(
    "<div class=pending><span>" +
      title +
      "</span>" +
      waitDots() +
      "</div><small>" +
      tip +
      "</small>" +
      idleActions(),
  );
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
let clockOffset = 0,
  audioCtx;
function lastTrade(j) {
  const x = P[v].m[j];
  return x === undefined ? "第一次密谈" : x ? "对方上次合作" : "对方上次背叛";
}
let readingTimer;
function endNotice() {
  clearTimeout(readingTimer);
  $("readingNotice")?.remove();
}
function readingNotice(invite, started = false) {
  endNotice();
  const notice = document.createElement("button");
  notice.id = "readingNotice";
  notice.className = "gold";
  notice.innerHTML = started
    ? pairText("游戏开始 · 进入对局", "Game started · Join table")
    : invite
      ? pairText("收到密谈邀请 · 去回应", "Whisper invitation · Respond")
      : pairText("轮到你了 · 返回牌桌", "Your turn · Back to game");
  notice.setAttribute("role", "button");
  notice.onclick = closePop;
  $("pop").prepend(notice);
  notice.focus({ preventScroll: true });
  $("pop").scrollTop = 0;
  readingTimer = setTimeout(() => {
    if (notice.isConnected) closePop();
  }, 1300);
}
$("pop").addEventListener("close", endNotice);
function keepReading(dialog, prev, next) {
  const g = next.game;
  if (
    !dialog.open ||
    !["guide", "journal", "seat", "evidence"].includes(dialog.dataset.panel) ||
    !g ||
    g.w >= 0 ||
    !prev?.game ||
    prev.match !== next.match ||
    prev.code !== next.code
  )
    return false;
  return g.phase.kind !== "vote" && g.i !== next.z;
}
function exitRoom(sure = false) {
  if (live?.game?.w < 0 && !sure)
    return askFirst(
      en ? "Leave this game?" : "离开这局游戏？",
      pairText(
        "你的座位会交给电脑，本局不能再回来。",
        "A bot takes your seat. You can’t rejoin this game.",
      ),
      pairText("离开", "Leave"),
      "exitRoom(true)",
    );
  active = false;
  if (read("last") === live.code) write("last", "");
  if (ws?.readyState === 1)
    ws.send(JSON.stringify({ action: "leave", match: live.match }));
  location.href = "./";
}
function updateSettingsNotice() {
  const notice = $("titlebar");
  if (!notice) return;
  const g = live?.game;
  const phase = g?.phase.kind;
  let text = "";
  if (g?.w >= 0) text = en ? "Game over" : "本局结束";
  else if (phase === "vote")
    text = en ? "Whisper invitation" : "等待你的密谈选择";
  else if (g && g.i === live.z && ["draw", "turn", "mask"].includes(phase))
    text = en ? "Your turn" : "轮到你了";
  notice.textContent = text || "设置";
}
function feedbackOptions() {
  return (
    '<div class="feedback">' +
    [
      ["sound", "提示音"],
      ["haptic", "振动"],
    ]
      .map(
        ([key, label]) =>
          `<label>${label}<input type="checkbox" role="switch" data-pref="${key}" ${read(key) === "1" ? "checked" : ""}></label>`,
      )
      .join("") +
    "</div>"
  );
}
$("pop").addEventListener("change", (event) => {
  const control = event.target;
  if (!control.matches(".feedback input[data-pref]")) return;
  const key = control.dataset.pref;
  write(key, control.checked ? "1" : "0");
  if (!control.checked) return;
  if (key === "sound") playTone();
  else vibrateOnce();
});
function vibrateOnce(pattern = 24) {
  try {
    navigator.vibrate?.(pattern);
  } catch {}
}
function cue(kind = "turn") {
  const [hz, pattern] = {
    turn: [620, 24],
    invite: [730, [15, 45, 15]],
    share: [820, 16],
    betray: [245, [30, 55, 30]],
    clue: [540, 12],
    miss: [215, [25, 55, 25]],
    solve: [960, [18, 45, 32]],
  }[kind];
  if (read("haptic") === "1") vibrateOnce(pattern);
  playTone(hz);
}
function playTone(hz = 620) {
  if (read("sound") !== "1" || !window.AudioContext) return;
  try {
    audioCtx ??= new AudioContext();
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    let o = audioCtx.createOscillator(),
      g = audioCtx.createGain(),
      t = audioCtx.currentTime;
    o.frequency.value = hz;
    g.gain.setValueAtTime(0.045, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    o.connect(g).connect(audioCtx.destination);
    o.start();
    o.stop(t + 0.1);
  } catch {}
}
// A short stylised call for each role, built from oscillators like the tones
// above. Call it only once roles are public: the final reveal and result cards.
function roleCall(x) {
  if (read("sound") !== "1" || !window.AudioContext) return;
  // [wave, [[seconds, hertz], ...], length, start, peak gain, tremolo hertz]
  const calls = {
    A: [
      [
        "sine",
        [
          [0, 880],
          [0.16, 620],
        ],
        0.18,
        0,
        0.05,
      ],
      [
        "sine",
        [
          [0, 820],
          [0.18, 560],
        ],
        0.2,
        0.22,
        0.045,
      ],
    ],
    B: [
      [
        "sawtooth",
        [
          [0, 96],
          [0.4, 62],
        ],
        0.42,
        0,
        0.06,
        22,
      ],
    ],
    C: [
      [
        "sawtooth",
        [
          [0, 560],
          [0.17, 400],
        ],
        0.18,
        0,
        0.035,
        38,
      ],
      [
        "sawtooth",
        [
          [0, 540],
          [0.17, 380],
        ],
        0.18,
        0.24,
        0.035,
        38,
      ],
    ],
    D: [
      [
        "triangle",
        [
          [0, 620],
          [0.12, 760],
          [0.32, 600],
        ],
        0.34,
        0,
        0.05,
        9,
      ],
    ],
    E: [
      [
        "sine",
        [
          [0, 2500],
          [0.33, 1500],
        ],
        0.36,
        0,
        0.035,
      ],
    ],
    F: [
      [
        "square",
        [
          [0, 650],
          [0.05, 1150],
          [0.12, 520],
        ],
        0.13,
        0,
        0.022,
      ],
      [
        "square",
        [
          [0, 700],
          [0.05, 1200],
          [0.12, 560],
        ],
        0.13,
        0.19,
        0.022,
      ],
    ],
  }[x];
  if (!calls) return;
  try {
    audioCtx ??= new AudioContext();
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    const t0 = audioCtx.currentTime + 0.02;
    for (const [wave, points, length, start, peak, tremolo] of calls) {
      const o = audioCtx.createOscillator(),
        g = audioCtx.createGain(),
        at = t0 + start;
      o.type = wave;
      o.frequency.setValueAtTime(points[0][1], at);
      for (const [s, hz] of points.slice(1))
        o.frequency.exponentialRampToValueAtTime(hz, at + s);
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(peak, at + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, at + length);
      o.connect(g).connect(audioCtx.destination);
      if (tremolo) {
        const lfo = audioCtx.createOscillator(),
          depth = audioCtx.createGain();
        lfo.frequency.value = tremolo;
        depth.gain.value = peak * 0.6;
        lfo.connect(depth).connect(g.gain);
        lfo.start(at);
        lfo.stop(at + length);
      }
      o.start(at);
      o.stop(at + length + 0.02);
    }
  } catch {}
}
function zoomQR() {
  popup("扫码加入 · " + live.code, "<canvas id=bigQR></canvas>");
  drawQR($("bigQR"), link(), { width: 320, margin: 4 });
}
function updateTimer() {
  if (!live?.game || live.game.w >= 0 || !$("dock")) return;
  let counter = $("clock");
  if (!live.deadline) {
    counter?.remove();
    return;
  }
  // The time left sits at the right of the tray's title row.
  const slot = $("dock").querySelector(".trayTime");
  if (!counter) {
    counter = document.createElement("small");
    counter.id = "clock";
  }
  if (slot ? counter.parentElement !== slot : !counter.isConnected)
    slot ? slot.append(counter) : $("dock").prepend(counter);
  let s = Math.max(
    0,
    Math.ceil((live.deadline + clockOffset - Date.now()) / 1000),
  );
  if (counter.textContent !== s + (en ? " s" : " 秒"))
    counter.textContent = s + (en ? " s" : " 秒");
  counter.className = s <= 10 ? "urgent" : "";
}
setInterval(updateTimer, 1000);
const roomId = new URLSearchParams(location.search).get("room")?.toUpperCase();
$("backRoom").hidden = !read("last") || !read("token." + read("last"));
if (!$("backRoom").hidden)
  $("backRoom").innerHTML = pairText(
    "重连房间 " + escapeText(read("last")),
    "Rejoin room " + escapeText(read("last")),
  );
if (validCode(roomId || "")) {
  let token = read("token." + roomId);
  if (token) connect({ id: roomId, token, resume: true });
  else netForm(false, roomId);
}
