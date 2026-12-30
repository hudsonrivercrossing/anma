// Written in place, taken further at the owner's direction.
// The notebook carries what you know: every result is marked on the grid.
// One caption under the grid says what the newest mark means. A log button
// opens everything so far, like an inbox. The bottom is an action tray: your
// actions, who you are waiting for, what someone asks of you, and what was
// just done all live there.
(() => {
  const css = document.createElement("style");
  css.textContent = `
  .vt-cap { position:relative; padding:8px 52px 6px 4px; border-top:1px solid var(--edge); min-height:86px; }
  .vt-kick { font-size:12px; color:var(--soft); font-variant-numeric:tabular-nums; }
  .vt-kick b { font-weight:600; }
  .vt-good { color:var(--good); } .vt-bad { color:var(--bad); } .vt-alert { color:var(--accent); }
  .vt-head { display:block; margin-top:2px; font-size:17px; font-weight:600; line-height:1.4; text-wrap:balance; }
  .vt-cap.vt-quiet .vt-head { font-size:15px; font-weight:400; }
  .vt-cap small { display:block; margin-top:2px; color:var(--soft); font-size:13px; line-height:1.45; }
  .vt-empty { color:var(--soft); font-size:13px; padding-top:6px; }
  .vt-log { position:absolute; top:4px; right:0; width:44px; height:44px; display:grid; place-items:center; border:0; border-radius:10px; background:none; color:var(--soft); cursor:pointer; -webkit-tap-highlight-color:transparent; }
  .vt-log:active { background:var(--panel); }
  .vt-log svg { width:22px; height:22px; }
  .vt-log i { position:absolute; top:8px; right:7px; min-width:16px; height:16px; padding:0 4px; border-radius:8px; background:var(--panel); border:1px solid var(--edge); color:var(--soft); font:600 10px/14px system-ui; font-style:normal; text-align:center; font-variant-numeric:tabular-nums; }
  .phone .grid span.vt-at { box-shadow:inset 0 0 0 1.5px var(--accent); }
  .phone .grid span.h.vt-at { box-shadow:none; color:var(--ink); font-weight:600; }
  .phone .grid span.vt-auto { opacity:.55; }
  .phone .grid span.vt-doubt { outline:1px dashed var(--accent); outline-offset:-1px; }
  .phone .grid span.vt-seat { position:relative; }
  .vt-pip { position:absolute; top:2px; right:-3px; width:5px; height:5px; border-radius:50%; }
  .vt-pip.vt-bad { background:var(--bad); } .vt-pip.vt-good { background:var(--good); }
  .vt-pip.vt-alert { box-shadow:inset 0 0 0 1.5px var(--accent); }
  .phone .status span.vt-at { color:var(--accent); }
  /* The tray replaces the plain dock. Its height never changes. */
  .phone .dockbar.vt-tray { display:block; padding:10px 12px 12px; background:var(--panel); border-top:1px solid var(--edge); border-radius:16px 16px 0 0; }
  .vt-done { display:flex; align-items:center; gap:6px; min-height:22px; color:var(--soft); font-size:12px; }
  .vt-done em { font-style:normal; padding:1px 7px; border-radius:6px; border:1px solid var(--edge); font-weight:600; }
  .vt-done em.vt-c { color:var(--good); } .vt-done em.vt-b { color:var(--bad); }
  .vt-now { display:flex; align-items:center; justify-content:space-between; gap:8px; margin:6px 0 8px; min-height:24px; }
  .vt-now strong { font-size:15px; }
  .vt-now.vt-wait strong { font-weight:500; color:var(--soft); }
  .vt-seats { display:flex; gap:4px; }
  .vt-seats b { width:7px; height:7px; border-radius:50%; background:var(--line); }
  .vt-seats b.vt-on { background:var(--accent); }
  .vt-acts { display:grid; grid-template-columns:repeat(3,1fr); gap:6px; }
  .vt-acts.vt-two { grid-template-columns:repeat(2,1fr); }
  .vt-acts i { font-style:normal; text-align:center; padding:12px 0; min-height:44px; border-radius:10px; background:var(--bg); border:1px solid var(--edge); font-weight:600; font-size:14px; }
  .vt-acts i.vt-gold { background:var(--primary); color:var(--on-primary); border-color:transparent; }
  .vt-acts.vt-off i { opacity:.38; }
  /* The log: a sheet over the lower half, newest first. */
  .vt-sheet { position:absolute; left:0; right:0; bottom:0; top:150px; display:flex; flex-direction:column; background:var(--panel); border-top:1px solid var(--edge); border-radius:18px 18px 0 0; box-shadow:0 -12px 30px #0006; }
  .vt-sheet header { display:flex; align-items:center; justify-content:space-between; padding:6px 6px 6px 16px; border-bottom:1px solid var(--edge); }
  .vt-sheet header b { font-size:15px; }
  .vt-sheet header button { min-width:44px; min-height:44px; border:0; background:none; color:var(--ink); font:inherit; cursor:pointer; }
  .vt-sheet ol { list-style:none; margin:0; padding:0 16px; overflow:auto; }
  .vt-sheet li { padding:9px 0; border-bottom:1px solid var(--edge); font-size:14px; line-height:1.45; }
  .vt-sheet li:first-child { color:var(--ink); }
  .vt-sheet li { color:var(--soft); }
  .vt-sheet li small { display:block; font-size:12px; }
  .vt-sheet li.vt-table { font-size:13px; }`;
  document.head.append(css);

  // Where each event of this mock game lands. In the real game the event would
  // carry { seat, role } and this table would not exist.
  // Rows: 0 you, 1 Max, 2 Iris, 3 Leo, 4 Cole. Columns: A to F.
  const HOME = {
    1: { no: [3, 1] },
    2: { seat: 1, pip: "bad" },
    3: { seat: 2, pip: "alert", doubt: true },
    4: { yes: [4, 5] },
    5: { yes: [1, 3] },
    6: { no: [3, 2], seat: 3, pip: "good" },
    7: { counter: true },
    8: { seat: 1 },
  };
  const KIND = {
    check: ["查验", "Check"],
    whisper: ["密谈", "Whisper"],
    leak: ["截获", "Intercepted"],
    mask: ["面具", "Mask"],
    milestone: ["进度", "Progress"],
    miss: ["破案", "Solve"],
  };
  const EASE = "cubic-bezier(.32,.72,0,1)";
  const state = new WeakMap();

  const spans = (ctx) => ctx.phone.querySelectorAll(".grid span");
  const cell = (ctx, r, c) => spans(ctx)[7 + r * 7 + 1 + c];
  const seat = (ctx, r) => spans(ctx)[7 + r * 7];

  // Write the event into the notebook once and return what it touched.
  function land(e, ctx) {
    const h = HOME[e.n] || {},
      at = [],
      fresh = [],
      auto = [];
    const put = (r, c, yes, derived) => {
      const el = cell(ctx, r, c);
      if (!el || el.classList.contains("y") || el.classList.contains("n"))
        return el;
      el.className = (yes ? "y" : "n") + (derived ? " vt-auto" : "");
      el.textContent = yes ? "✓" : "×";
      (derived ? auto : fresh).push(el);
      return el;
    };
    if (h.no) at.push(put(h.no[0], h.no[1], false), seat(ctx, h.no[0]));
    if (h.yes) {
      const [r, c] = h.yes;
      at.push(put(r, c, true), seat(ctx, r));
      for (let i = 0; i < 6; i++) if (i !== c) put(r, i, false, true);
      for (let j = 0; j < 5; j++) if (j !== r) put(j, c, false, true);
    }
    if (h.seat != null) {
      const el = seat(ctx, h.seat);
      at.push(el);
      if (h.pip) {
        el.classList.add("vt-seat");
        el.querySelector(".vt-pip")?.remove();
        el.insertAdjacentHTML(
          "beforeend",
          '<b class="vt-pip vt-' + h.pip + '"></b>',
        );
        fresh.push(el.lastElementChild);
      }
    }
    if (h.doubt)
      for (let r = 1; r < 5; r++)
        for (let c = 0; c < 6; c++) {
          const el = cell(ctx, r, c);
          if (el.classList.contains("n") && !el.classList.contains("vt-auto"))
            (el.classList.add("vt-doubt"), at.push(el));
        }
    if (h.counter) at.push(ctx.phone.querySelector(".status .k").parentElement);
    if (!ctx.reduced()) {
      for (const el of fresh)
        el.animate(
          [
            { opacity: 0, transform: "scale(1.3)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 220, easing: EASE },
        );
      for (const el of auto)
        el.animate([{ opacity: 0 }, { opacity: 0.55 }], {
          duration: 200,
          delay: 140,
          fill: "backwards",
        });
    }
    return at.filter(Boolean);
  }

  // What the tray says after each event of this mock game. In the real game
  // this comes from the turn state, not from a table.
  const P = {
    max: ["麦克斯", "Max"],
    iris: ["艾瑞丝", "Iris"],
    leo: ["里奥", "Leo"],
    cole: ["科尔", "Cole"],
  };
  const TRAY = [
    { now: "turn" },
    {
      done: ["你查验了里奥", "You checked Leo"],
      now: "wait",
      who: "max",
      seat: 1,
    },
    { duel: ["C", "B", "max"], now: "wait", who: "iris", seat: 2 },
    {
      done: ["艾瑞丝查验，抽到了面具", "Iris checked and drew the Mask"],
      now: "wait",
      who: "leo",
      seat: 3,
    },
    {
      done: ["你查验了科尔", "You checked Cole"],
      now: "wait",
      who: "max",
      seat: 1,
    },
    {
      done: [
        "艾瑞丝和麦克斯密谈，互相背叛",
        "Iris and Max whispered. Both betrayed",
      ],
      now: "ask",
      who: "leo",
    },
    { duel: ["C", "C", "leo"], now: "turn" },
    { duel: ["C", "C", "leo"], now: "turn", solve: true },
    {
      done: ["麦克斯破案，猜错了", "Max tried to solve and missed"],
      now: "wait",
      who: "iris",
      seat: 2,
    },
  ];
  function tray(ctx, n, arrived) {
    const { t } = ctx,
      s = TRAY[n],
      el = ctx.phone.querySelector(".dockbar");
    const word = (x) =>
      x === "C" ? t("合作", "Cooperate") : t("背叛", "Betray");
    const done = s.duel
      ? t("你", "You") +
        ' <em class="vt-' +
        s.duel[0].toLowerCase() +
        '">' +
        word(s.duel[0]) +
        "</em> " +
        t(...P[s.duel[2]]) +
        ' <em class="vt-' +
        s.duel[1].toLowerCase() +
        '">' +
        word(s.duel[1]) +
        "</em>"
      : s.done
        ? t(...s.done)
        : t("还没有人行动", "No one has acted yet");
    const now =
      s.now === "turn"
        ? "<strong>" + t("轮到你了", "Your turn") + "</strong>"
        : s.now === "ask"
          ? "<strong>" +
            t(P[s.who][0] + "想和你密谈", P[s.who][1] + " wants to whisper") +
            "</strong>"
          : "<strong>" +
            t("等待" + P[s.who][0] + "行动", "Waiting for " + P[s.who][1]) +
            '</strong><span class="vt-seats">' +
            [0, 1, 2, 3, 4]
              .map(
                (j) => '<b class="' + (j === s.seat ? "vt-on" : "") + '"></b>',
              )
              .join("") +
            "</span>";
    const acts =
      s.now === "ask"
        ? '<div class="vt-acts vt-two"><i>' +
          t("合作", "Cooperate") +
          "</i><i>" +
          t("背叛", "Betray") +
          "</i></div>"
        : '<div class="vt-acts' +
          (s.now === "wait" ? " vt-off" : "") +
          '"><i>' +
          t("查验", "Check") +
          "</i><i>" +
          t("密谈", "Whisper") +
          '</i><i class="' +
          (s.solve ? "vt-gold" : "") +
          '">' +
          t("破案", "Solve") +
          "</i></div>";
    el.className = "dockbar vt-tray";
    el.innerHTML =
      '<div class="vt-done"><span>' +
      t("刚才", "Just now") +
      "</span>" +
      done +
      '</div><div class="vt-now' +
      (s.now === "wait" ? " vt-wait" : "") +
      '" role="status">' +
      now +
      "</div>" +
      acts;
    if (arrived && !ctx.reduced())
      el.querySelector(".vt-now").animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 180,
        easing: EASE,
      });
  }

  const LOG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M8 7h11M8 12h11M8 17h11"/><circle cx="4.2" cy="7" r=".9" fill="currentColor"/><circle cx="4.2" cy="12" r=".9" fill="currentColor"/><circle cx="4.2" cy="17" r=".9" fill="currentColor"/></svg>';
  function caption(ctx, s, arrived) {
    const { t } = ctx,
      entry = s.list[s.list.length - 1];
    ctx.phone
      .querySelectorAll(".vt-at")
      .forEach((el) => el.classList.remove("vt-at"));
    const cap = s.cap;
    const button =
      '<button type="button" class="vt-log" aria-label="' +
      t("记录", "Log") +
      '">' +
      LOG +
      (s.list.length ? "<i>" + s.list.length + "</i>" : "") +
      "</button>";
    if (!entry) {
      cap.className = "vt-cap";
      cap.innerHTML =
        '<span class="vt-empty">' +
        t("暂时无事。有了会记在上面。", "Nothing yet. It gets written above.") +
        "</span>" +
        button;
    } else {
      const e = entry.e;
      entry.at.forEach((el) => el.classList.add("vt-at"));
      cap.className = "vt-cap" + (e.own ? "" : " vt-quiet");
      cap.innerHTML =
        '<span class="vt-kick">' +
        t("第 " + e.round + " 轮", "Round " + e.round) +
        ' · <b class="vt-' +
        e.tone +
        '">' +
        t(...KIND[e.kind]) +
        "</b></span>" +
        '<strong class="vt-head">' +
        t(...e.head) +
        "</strong>" +
        (e.why ? "<small>" + t(...e.why) + "</small>" : "") +
        (e.body ? "<small>" + t(...e.body) + "</small>" : "") +
        button;
      if (arrived && !ctx.reduced())
        cap.querySelector(".vt-head").animate(
          [
            { opacity: 0, transform: "translateY(4px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 200, easing: EASE },
        );
    }
    cap.querySelector(".vt-log").onclick = () => openLog(ctx, s);
  }
  // Everything so far, newest first. A record to read: rows are not pressed.
  function openLog(ctx, s) {
    const { t } = ctx;
    ctx.overlay.querySelector(".vt-sheet")?.remove();
    const sheet = document.createElement("div");
    sheet.className = "vt-sheet";
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-label", t("记录", "Log"));
    sheet.innerHTML =
      "<header><b>" +
      t("记录", "Log") +
      '</b><button type="button">' +
      t("关闭", "Close") +
      "</button></header><ol>" +
      (s.list.length
        ? s.list
            .slice()
            .reverse()
            .map(
              ({ e }) =>
                '<li class="' +
                (e.own ? "" : "vt-table") +
                '"><small>' +
                t("第 " + e.round + " 轮", "Round " + e.round) +
                " · " +
                t(...KIND[e.kind]) +
                (e.own ? "" : " · " + t("桌上", "At the table")) +
                "</small>" +
                t(...e.head) +
                (e.why ? "<small>" + t(...e.why) + "</small>" : "") +
                (e.body ? "<small>" + t(...e.body) + "</small>" : "") +
                "</li>",
            )
            .join("")
        : "<li>" + t("还没有记录。", "Nothing recorded yet.") + "</li>") +
      "</ol>";
    ctx.overlay.append(sheet);
    const close = () => {
      if (ctx.reduced()) return sheet.remove();
      sheet.animate(
        [{ transform: "none" }, { transform: "translateY(100%)" }],
        { duration: 180, easing: "ease-in", fill: "forwards" },
      ).onfinish = () => sheet.remove();
    };
    sheet.querySelector("button").onclick = close;
    if (!ctx.reduced())
      sheet.animate(
        [{ transform: "translateY(100%)" }, { transform: "none" }],
        { duration: 260, easing: EASE },
      );
    sheet.querySelector("button").focus({ preventScroll: true });
  }

  registerVariant({
    key: "tray",
    name: ["记在原处 · 行动托盘", "In place, with an action tray"],
    by: "Owner's direction, on the game UX designer's idea",
    why: [
      "知道的事记在格子上，下面一句话说明最新的那一处。右上角是记录，点开像收件箱。底部是行动托盘：你的行动、在等谁、别人找你做什么、刚才做了什么，都在这一处。",
      "What you know is marked on the grid, with one caption for the newest mark. The log button opens everything so far. The tray at the bottom holds your actions, who you are waiting for, what is asked of you, and what was just done.",
    ],
    mount(ctx) {
      ctx.info.innerHTML = '<div class="vt-cap" aria-live="polite"></div>';
      const s = { list: [], cap: ctx.info.firstElementChild };
      state.set(ctx.info, s);
      caption(ctx, s, false);
      tray(ctx, 0, false);
    },
    onEvent(e, ctx) {
      const s = state.get(ctx.info);
      ctx.overlay.querySelector(".vt-sheet")?.remove();
      s.list.push({ e, at: land(e, ctx) });
      caption(ctx, s, true);
      tray(ctx, e.n, true);
    },
  });
})();
