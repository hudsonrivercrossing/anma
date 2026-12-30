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
// In practice the others answer instantly. Hold the board on the player's own
// result for a beat first, so two sets of changes never arrive as one.
let turnPause = null;
function finishPaced() {
  const pause =
    typeof window.matchMedia !== "function" ? 0 : matchMediaSafe() ? 500 : 1150;
  if (!pause || w >= 0 || live) return finish();
  screen(
    "<div class=pending><span>" +
      pairText("其他人行动中", "The others are moving") +
      "</span>" +
      waitDots() +
      "</div>" +
      idleActions(),
    "wait",
  );
  // The result just shown gets its reading time before the others answer.
  const wait = Math.max(pause, sayHold());
  clearTimeout(turnPause);
  turnPause = setTimeout(() => {
    turnPause = null;
    finish();
  }, wait);
}
// Every state of the tray has the same parts in the same places: a title row
// with the time left on its right, a second line for guidance, then the
// buttons. States hand over free-form markup; this sorts what comes before the
// first button into those parts.
function shapeTray(dock) {
  // A check in progress keeps its own box inside the tray; shape that too.
  const inner = dock.querySelector(":scope > #checkDecision");
  if (inner) shapeTray(inner);
  const title = [],
    notes = [];
  for (const node of Array.from(dock.childNodes)) {
    if (node.nodeType === 3 && !node.textContent.trim()) continue;
    if (
      node.nodeType === 1 &&
      (node.matches(
        ".row, button, .result, .sealed, #coach, #checkDecision, #resumeCheck",
      ) ||
        node.querySelector("button"))
    )
      break;
    (node.nodeType === 1 && node.matches("p, small") ? notes : title).push(
      node,
    );
  }
  if (!title.length && !notes.length) return;
  const now = document.createElement("div"),
    head = document.createElement("div"),
    sub = document.createElement("div");
  now.className = "trayNow";
  now.setAttribute("role", "status");
  head.className = "trayTitle";
  sub.className = "traySub";
  (title[0] || notes[0]).before(now, sub);
  head.append(...title);
  now.append(head);
  now.insertAdjacentHTML("beforeend", '<span class="trayTime"></span>');
  sub.append(...notes);
}
// While the player waits, the tray keeps its shape: the three actions stay in
// place, unavailable, and three dots show that the table is still moving.
function waitDots() {
  return '<span class="waitDots" aria-hidden="true"><b></b><b></b><b></b></span>';
}
function idleActions() {
  return (
    '<div class="row idle">' +
    B("查验", "", "", true) +
    B("密谈", "", "", true) +
    B("破案", "", "", true) +
    "</div>"
  );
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
          (end ? animal(T[j]) + roleCode(T[j]) : j < H ? "真人" : "BOT") +
          "</div>",
      )
      .join("") +
    "</div>"
  );
}
// Two themes from one palette. Older saved choices fall back to dark.
const themes = ["dark", "light"],
  titles = ["深色", "浅色"];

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
  if (!themes[n]) n = 0;
  document.documentElement.dataset.theme = themes[n];
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", palette[themes[n]].bg);
  write("theme", themes[n]);
  document.querySelectorAll(".skins button").forEach((button, j) => {
    button.classList.toggle("on", j === n);
    button.setAttribute("aria-pressed", String(j === n));
  });
}
function closePop() {
  $("pop").close();
}
function popup(title, html = "", part = "") {
  $("pop").dataset.panel = part;
  $("titlebar").textContent = title;
  $("content").innerHTML = html;
  $("guide").hidden = part !== "guide";
  if (!$("pop").open) $("pop").showModal();
  $("pop").scrollTop = 0;
}
function rules() {
  briefing(true);
  popup("玩法", "", "guide");
}
// There is no reporting service. If a script fails, say so once instead of
// leaving a frozen screen.
let crashed = false;
function crashNotice() {
  if (crashed) return;
  crashed = true;
  const note = $("network");
  if (!note) return;
  note.hidden = false;
  note.innerHTML = pairText(
    "出了点问题。刷新页面可以继续。",
    "Something went wrong. Reload the page to continue.",
  );
}
addEventListener("error", crashNotice);
addEventListener("unhandledrejection", crashNotice);
let live = null;
function settings() {
  const playing = $("home").hidden && !$("board").hidden;
  const actions = playing
    ? '<div class="sheetActions">' +
      (live?.game ? B("房间信息", "roomMenu()") : "") +
      B("玩法", "rules()") +
      (live
        ? B("退出房间", "exitRoom()", "leave")
        : B(
            "返回首页",
            previewStyle ? "location.assign(location.pathname)" : "goHome()",
          )) +
      "</div>"
    : "";
  popup(
    "设置",
    '<div class="prefs">' +
      preferences() +
      ($("matrix")
        ? '<label class="checkRow">自动推理<input type=checkbox ' +
          (aux ? "checked" : "") +
          ' onchange="aux=this.checked;grid()"></label>'
        : "") +
      feedbackOptions() +
      actions +
      '</div><p class="buildNote" translate="no">' +
      pairText("暗码 · 第 ", "ANMA · version ") +
      buildNumber() +
      pairText(" 版", "") +
      "</p>",
    "settings",
  );
  theme(themes.indexOf(document.documentElement.dataset.theme));
  updateSettingsNotice();
}
// The top-right button follows the screen: the room leaderboard while waiting
// for the next game, the stamp album on the results, the log during play.
// The release number is the cache stamp on the page's own stylesheet link, so
// there is one place to bump it.
function buildNumber() {
  return (
    document
      .querySelector('link[href*="style.css?v="]')
      ?.getAttribute("href")
      .match(/v=(\d+)/)?.[1] || "?"
  );
}
function labelHeader() {
  const b = $("historyBtn");
  const waiting = document.querySelector(".guestRoom"),
    done = document.querySelector("#board.ended .finish");
  if (waiting) b.textContent = "排行";
  else if (done) b.textContent = "印章册";
  b.classList.toggle("fresh", !!(done && finalState?.freshStamps?.length));
}
function roomLadder() {
  popup("房间排行", ladder(live.leaders), "room");
}
function historyView() {
  if (document.querySelector(".guestRoom")) return roomLadder();
  if (document.querySelector("#board.ended .finish")) return stampAlbum();
  if (live && w >= 0) return onlineReview();
  if (live) return roomMenu();
  if (!$("home").hidden) return rules();
  if (w >= 0) return review();
  // In play there is one log, under the notebook. This button is the rules.
  rules();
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
  $("historyBtn").textContent = "玩法";
  $("badge").textContent = "暗码";
  scrollTo(0, 0);
}
// A save from before the six-role cap, or a damaged one, cannot be resumed.
function staleSave(o) {
  return (
    !o ||
    o.d == 2 ||
    !Array.isArray(o.P) ||
    o.P.length !== 5 ||
    /[^A-F?]/.test(o.T || "") ||
    o.P.some((p) => !Array.isArray(p.k) || p.k.some((k) => /[^A-F]/.test(k)))
  );
}
function restore() {
  let o = null;
  try {
    o = JSON.parse(read("state"));
  } catch {}
  if (staleSave(o)) {
    removeSave();
    $("resume").hidden = true;
    return popup(
      en ? "This save can’t be resumed" : "这个存档无法继续",
      "<p>" +
        pairText(
          "它来自旧版本的规则。已为你清除，可以直接开一局新的。",
          "It comes from an older version of the rules. It has been cleared, and you can start a new game.",
        ) +
        "</p>" +
        B(pairText("开始新的一局", "Start a new game"), "launch(true)", "gold"),
      "confirm",
    );
  }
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
  enter();
  if (o.inv) ask(...o.inv);
  else loop();
}
// Destructive choices use the app's own sheet. The safe choice comes first.
function askFirst(title, body, label, action) {
  popup(
    title,
    "<p>" +
      body +
      "</p>" +
      row(
        B(pairText("取消", "Cancel"), "closePop()") + B(label, action, "leave"),
      ),
    "confirm",
  );
  $("content").querySelector("button").focus({ preventScroll: true });
}
function launch(sure = false) {
  if (read("state") && !sure)
    return askFirst(
      en ? "Start a new game?" : "重新发牌？",
      pairText(
        "未完成的练习局会被替换。",
        "Your unfinished practice game will be replaced.",
      ),
      pairText("重新发牌", "Start over"),
      "launch(true)",
    );
  localRoom = { match: 0 };
  start();
}
function showAlbumLink() {
  const link = $("albumHome");
  if (!link || typeof ownedStamps !== "function") return;
  link.hidden = !ownedStamps().size;
  if (!link.hidden) link.innerHTML = albumLabel() + " ›";
}
function goHome() {
  clearTimeout(turnPause);
  showAlbumLink();
  clearVerdict();
  closePop();
  dockSize?.disconnect();
  freeTurn = false;
  $("board").hidden = true;
  $("board").innerHTML = "";
  $("board").style.paddingBottom = "";
  $("home").hidden = false;
  $("historyBtn").textContent = "玩法";
  $("badge").textContent = "暗码";
  $("resume").hidden = !read("state");
  try {
    const saved = JSON.parse(read("state") || "null");
    if (saved?.r)
      $("resume").innerHTML = pairText(
        "继续练习 · 第 " + saved.r + " 轮",
        "Resume practice · Round " + saved.r,
      );
  } catch {}
  w = -1;
  scrollTo(0, 0);
}
function start() {
  clearTimeout(turnPause);
  clearVerdict();
  startedAt = Date.now();
  previousHands.clear();
  lastEvidence.clear();
  seed = Date.now() >>> 0;
  H = 1;
  mode(3);
  init();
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
    aux ? "候选身份　" + options.map((x) => animal(x)).join("") : "手动推理中",
    mask?.a === a ? "R" + mask.r + " 获得面具，选择保密" : "",
    P[a].lock === r ? "本轮不能破案" : "",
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
    person(a) + (a === v ? "" : " · " + (a < H ? "真人" : "Bot")),
    "<div class=logs>" +
      "<small>" +
      name(a) +
      "</small>" +
      details.map((t) => "<p>" + t + "</p>").join("") +
      "</div>" +
      (canInvite
        ? B(
            pairText("邀请 ", "Whisper with ") + tag(a) + pairText(" 密谈", ""),
            "inviteFromPanel(" + a + ")",
            "gold",
          )
        : ""),
    "seat",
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
  const p = P[v];
  $("badge").innerHTML = pairText("第 " + r + " 轮", "Round " + r);
  $("board").innerHTML = `
 <div id="hand" class="status"></div>
 <div id=matrix></div>
 <section id=dispatch aria-live=polite></section>
 <div id=dock class="dock ${stage}">${s}</div>`;
  shapeTray($("dock"));
  // Two opposite choices that cannot be taken back have just replaced other
  // buttons. Ignore taps for a moment so a thumb already moving cannot pick.
  const tray = $("dock");
  if (tray.querySelector('#yes, [onclick*="vote"], [onclick*="mask"]')) {
    tray.inert = true;
    setTimeout(() => (tray.inert = false), 350);
  }
  dockSize?.disconnect();
  dockSize?.observe($("dock"));
  grid();
  if (entering && r === 1) $("hand").classList.add("dealt");
  const { signal, log } = showDispatch(p);
  if (signal || newTurn) cue(signal || "turn");
  scrollTo(0, 0);
  let m = $("matrix");
  if (newTurn) {
    $("dock").classList.add("justArrived");
  }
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
      person(a) + " · " + alias(letters[x]),
      "<p>" +
        (fs.map((f) => intel(note(f))).join(" / ") ||
          (cell.textContent == "·"
            ? "暂无直接记录"
            : "由其他证据推导或来自历史记录")) +
        "</p>" +
        hist.map((f) => "<p>面具前 · " + intel(note(f)) + "</p>").join(""),
      "evidence",
    );
  };
  const prev = lastEvidence.get(v);
  for (const f of p.f)
    if ((previewStyle || (prev && !prev.has(String(f)))) && f[0] !== v)
      m.querySelector("table").rows[f[0] + 1].cells[
        letters.indexOf(f[1]) + 1
      ].classList.add("fresh");
  lastEvidence.set(v, new Set(p.f.map(String)));
  teachTurn(p, stage, log);
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden && !live && H > 1 && w < 0 && !$("veil").open)
    $("veil").showModal();
});
function grid() {
  drawGrid();
  handStatus();
  if (w < 0)
    $("matrix").querySelector("table").rows[i + 1].classList.add("acting");
  const table = $("matrix").querySelector("table");
  table.className = "size" + letters.length;
  table.rows[0].cells[letters.indexOf(T[v]) + 1]?.classList.add("mineHead");
  for (const a of seats) {
    if (a === v) table.rows[a + 1].classList.add("ownSeat");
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
      if (letters[t.cellIndex - 1] === T[v]) t.classList.add("mineCol");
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
    "<table><tr><th></th>" +
    letters
      .map(
        (x) =>
          '<th scope=col aria-label="' +
          x +
          " " +
          alias(x) +
          '">' +
          animal(x) +
          x +
          "</th>",
      )
      .join("") +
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
                    ? '<td class="stale">◷</td>'
                    : "<td>·</td>";
            })
            .join("") +
          "</tr>",
      )
      .join("") +
    "</table>";
}
function menu() {
  if (live) return renderOnline();
  turnPanel("investigate()", "choose()");
}
function turnPanel(drawAction, talkAction) {
  let lock = P[i].lock === r;
  // The title is always the same short line; guidance sits under it.
  const guide = lock
    ? "本轮不能破案。可查验或密谈。"
    : r == 1
      ? pairText("你的身份是", "Your role is ") +
        roleCode(T[i]) +
        pairText(
          "。先查验一位玩家。第 2 轮起可密谈，第 3 轮起可破案。",
          ". Check someone first. Whispers open in round 2, solving in round 3.",
        )
      : tableRecap(P[v]) || (r == 2 ? "密谈已开放，下轮可破案。" : "");
  screen(
    "轮到你了" +
      (guide ? "<small>" + guide + "</small>" : "") +
      row(
        (P[i].k.length === 1
          ? B("等待", drawAction)
          : B("查验", "confirmCheck()")) +
          // An action that is not open yet says when it opens.
          B(
            (r < 2 ? opensIn(2) : "") + "密谈",
            talkAction,
            r < 2 ? "locked" : "",
            !targets().length,
          ) +
          B(
            (r < 3 ? opensIn(3) : lock ? opensIn(r + 1) : "") + "破案",
            "guessing()",
            r < 3 || lock ? "locked" : "",
            r < 3 || lock,
          ),
      ),
    "turn",
  );
}
function opensIn(round) {
  return (
    '<small class="when">' +
    pairText("第 " + round + " 轮", "Round " + round) +
    "</small>"
  );
}
function confirmCheck() {
  screen(
    pairText("查验", "Check") +
      "<small>" +
      pairText(
        "抽牌后必须完成查验或面具选择。",
        "After drawing, finish the check or Mask choice.",
      ) +
      "</small>" +
      row(
        B("返回", "menu()") +
          B(
            pairText("抽牌", "Draw"),
            live ? "sendMove('draw',null)" : "investigate()",
            "gold drawConfirm",
          ),
      ),
    "checkConfirm",
  );
  updateTimer();
}
// Only collapse the decision. Never call draw() or advance the server step again.
function checkDecision(html, isMask = false) {
  screen(
    '<div id="checkDecision">' +
      html +
      B(
        pairText("返回推理表", "Back to notebook"),
        "foldCheck(true)",
        "foldCheck",
      ) +
      '</div><div id="resumeCheck" hidden>' +
      B(
        isMask
          ? pairText("继续选择面具", "Resume Mask choice")
          : pairText("继续查验", "Resume check"),
        "foldCheck(false)",
        "gold",
      ) +
      "</div>",
    "checking",
  );
}
function foldCheck(fold) {
  $("checkDecision").hidden = fold;
  $("resumeCheck").hidden = !fold;
  $(fold ? "resumeCheck" : "checkDecision")
    .querySelector("button")
    .focus({ preventScroll: true });
}
function checkTargets(x, action) {
  checkDecision(
    // The card that was drawn, then the question; what it means goes below.
    '<b class="drawn">' +
      animal(x) +
      "</b>" +
      pairText("查验谁？", "Check whom?") +
      "<small>" +
      pairText("你抽到了", "You drew the ") +
      roleCode(x) +
      pairText(
        "。指一个人，结果只有你看得见。",
        ". Point at someone. Only you see the result.",
      ) +
      "</small>" +
      row(
        options(v, x)
          .map((a) => B(tag(a), action(a)))
          .join(""),
      ),
  );
}
function maskCard() {
  return (
    '<span class="flipMask" aria-hidden="true"><i>?</i><i>' +
    maskGlyph() +
    "</i></span>"
  );
}
// The Mask has its own picture, so it is never mistaken for the game's mark.
function maskGlyph() {
  return '<svg class="maskGlyph" viewBox="0 0 64 64" width="1.15em" height="1.15em" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="M5 23c9-5 19-5 27 1 8-6 18-6 27-1 0 13-6 21-15 21-6 0-9-4-12-9-3 5-6 9-12 9C11 44 5 36 5 23ZM14 31a7 4.5 0 1 0 14 0a7 4.5 0 1 0-14 0ZM36 31a7 4.5 0 1 0 14 0a7 4.5 0 1 0-14 0Z"/></svg>';
}
function maskPrompt(keep, swap) {
  return (
    maskCard() +
    "<b>面具 · 现在换身份吗？</b><p>盲换会换成无人认领的那个身份，换前看不到。面具只能现在用。</p><small>只公开抽牌，不公开选择。</small>" +
    row(B("不换身份", keep) + B("盲换身份", swap))
  );
}
function investigate() {
  if (hit())
    return checkDecision(
      maskPrompt("resolveMask(false)", "resolveMask(true)"),
      true,
    );
  let x = draw();
  if (!x) return finish();
  checkTargets(x, (a) => "inspect(" + a + ",'" + x + "')");
}
function resolveMask(take) {
  change(take);
  if (H === 1) return finishPaced();
  screen(
    "你的身份为 " +
      T[i] +
      "。选择已锁定。" +
      row(B("结束回合", "finish()", "gold")),
  );
}
function inspect(a, x) {
  check(a, x);
  if (H === 1) return finishPaced();
  screen(
    '<span class="result">' +
      intel(P[i].log[0]) +
      "</span>" +
      row(B("结束回合", "finish()", "gold")),
  );
}
function choose() {
  screen(
    "找谁密谈？" +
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
function whisperPrompt(who, inviter, history = "") {
  return (
    (inviter ? "<b>" : "<b class=incoming>") +
    "密谈 · " +
    who +
    "</b>" +
    (history ? "<p>" + history + "</p>" : "") +
    "<p>" +
    pairText(
      "合作：交出线索。背叛：只拿不给。都背叛：谁也拿不到，身份还会泄露。",
      "Cooperate: hand over clues. Betray: take without giving. Both betray: nobody gets anything, and roles leak.",
    ) +
    "</p><small>" +
    pairText("选定后无法更改。", "Your choice is final.") +
    "</small>"
  );
}
function decision(j, cb) {
  screen(
    whisperPrompt(tag(j), v === i) +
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
      const reveal = () => {
        trade(j, x, y);
        receipt();
      };
      // A bot answers at once. Hold a beat so the reveal is a reveal.
      if (
        H !== 1 ||
        typeof window.matchMedia !== "function" ||
        matchMediaSafe()
      )
        return reveal();
      screen(
        "<div class=pending><span>" +
          tag(j) +
          pairText(" 在选…", " is choosing…") +
          "</span>" +
          waitDots() +
          '</div><div class="row idle">' +
          B("合作", "", "", true) +
          B("背叛", "", "", true) +
          "</div>",
        "wait",
      );
      clearTimeout(turnPause);
      turnPause = setTimeout(() => {
        turnPause = null;
        reveal();
      }, 800);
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
  if (H === 1) return cb === finish ? finishPaced() : cb();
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
  // With auto-deduce off, only the player's own role and directly confirmed
  // roles are filled in. Working out the rest is the point of that setting.
  fixed = seats.map((a) =>
    aux
      ? k.every((t) => t[a] == k[0][a])
        ? k[0][a]
        : ""
      : a === v
        ? T[v]
        : P[i].f.find((f) => f[0] === a && f[2])?.[1] || "",
  );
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
  // Once the notebook has named the unclaimed role, nobody can hold it.
  const out =
    hidden && aux
      ? letters.filter((x) => P[i].k.some((s) => !s.includes(x)))
      : [];
  const spare = out.length === 1 ? out[0] : "";
  screen(
    pairText("破案", "Solve") +
      "<small>" +
      pairText(
        "把五个人和身份对上。已经确定的替你填好了。",
        "Match all five to their roles. The ones you are sure of are filled in.",
      ) +
      "</small>" +
      row(
        picks
          .map((x, a) =>
            B(
              tag(a) + " " + (x ? animal(x) + x : "?"),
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
              .map((x) =>
                B(
                  animal(x) + x,
                  "assign('" + x + "')",
                  x === spare ? "unclaimed" : "",
                  x === spare,
                ),
              )
              .join(""),
          )
        : valid
          ? ""
          : "<p>与证据冲突，点选身份修改。</p>") +
      row(
        B("返回", "menu()") +
          B(
            slot >= 0
              ? pairText(
                  "还差 " + picks.filter((x) => !x).length + " 人",
                  picks.filter((x) => !x).length + " to go",
                )
              : pairText("提交答案", "Submit answer"),
            "submitAnswer()",
            "gold",
            !valid,
          ),
      ),
  );
}
function submitAnswer() {
  if (r < 3 || P[i].lock === r) return;
  if (live) return sendMove("solve", picks.join(""));
  if (!P[i].k.includes(picks.join(""))) return;
  solve(picks.join(""));
  if (H === 1 && w < 0) missVerdict(picks.join(""));
  if (H === 1 || w >= 0) finish();
  else screen("猜错了。下轮不能破案。" + row(B("继续", "finish()")));
}

theme(
  themes.indexOf(
    new URLSearchParams(location.search).get("theme") || read("theme"),
  ),
);
$("resume").hidden = !read("state");
if (!read("trained") && !read("state") && !read("last"))
  $("learnNow").hidden = false;
