// Written in place, taken further at the owner's direction.
// The notebook carries what you know: every result is marked on the grid, and
// one caption under it says what the newest mark means. A log button opens
// everything so far. The bottom is an action tray and holds actions only: what
// you can do, what someone asks of you, or who you are waiting for.
// The switches above the phone compare options for three open questions.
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
    2: { seat: 1 },
    3: { seat: 2, pip: "mask", doubt: true },
    4: { yes: [4, 5] },
    5: { yes: [1, 3] },
    6: { no: [3, 2], seat: 3 },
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
          '<b class="vt-pip">' + MASK + "</b>",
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

  const MASK =
    '<svg viewBox="0 0 64 64" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="M5 23c9-5 19-5 27 1 8-6 18-6 27-1 0 13-6 21-15 21-6 0-9-4-12-9-3 5-6 9-12 9C11 44 5 36 5 23ZM14 31a7 4.5 0 1 0 14 0a7 4.5 0 1 0-14 0ZM36 31a7 4.5 0 1 0 14 0a7 4.5 0 1 0-14 0Z"/></svg>';
  const more = document.createElement("style");
  more.textContent = `
  .vt-pip { position:absolute; top:1px; right:-6px; width:11px; height:11px; border-radius:0; color:var(--accent); background:none !important; box-shadow:none !important; }
  .vt-pip svg { display:block; width:100%; height:100%; }
  .vt-cap { padding-right:64px; }
  .vt-log { width:auto; min-width:44px; padding:0 8px; }
  .vt-log.vt-text { font:600 13px/1 system-ui; color:var(--soft); border:1px solid var(--edge); height:32px; top:10px; }
  .vt-opts { display:grid; gap:6px; margin:0 0 10px; }
  .vt-opts div { display:flex; align-items:center; gap:4px; flex-wrap:wrap; font-size:12px; color:var(--soft); }
  .vt-opts span { min-width:4.5em; }
  .vt-opts button { min-height:32px; padding:0 9px; border-radius:8px; border:1px solid var(--line); background:none; color:var(--ink); font:inherit; font-size:12px; cursor:pointer; }
  .vt-opts button[aria-pressed="true"] { border-color:var(--accent); color:var(--accent); }
  .vt-opts button svg { width:16px; height:16px; vertical-align:-3px; }
  .unit:has(.vt-opts) .why { min-height:0; }
  /* The tray holds actions only. */
  .vt-now { margin:0 0 8px; }
  .vt-dots { display:flex; gap:5px; align-items:center; }
  .vt-dots b { width:6px; height:6px; border-radius:50%; background:var(--soft); opacity:.3; }
  .vt-dots.vt-run b { animation:vtWait 1.5s ease-in-out infinite; }
  .vt-dots.vt-run b:nth-child(2) { animation-delay:.25s; }
  .vt-dots.vt-run b:nth-child(3) { animation-delay:.5s; }
  @keyframes vtWait { 0%, 60%, 100% { opacity:.3; } 30% { opacity:1; } }
  .vt-order { display:grid; grid-template-columns:repeat(5,1fr); gap:4px; }
  .vt-order i { font-style:normal; text-align:center; min-height:44px; display:grid; place-items:center; border-radius:10px; border:1px solid var(--edge); font-size:12px; color:var(--soft); }
  .vt-order i.vt-acted { opacity:.45; }
  .vt-order i.vt-on { border-color:var(--accent); color:var(--ink); font-weight:600; }
  /* Log panel samples. */
  .vt-sheet.vt-full { top:0; border-radius:0; }
  .vt-sheet h5 { margin:12px 0 0; font-size:12px; font-weight:600; color:var(--accent); letter-spacing:.04em; }
  .vt-sheet h5 + li { border-top:0; }`;
  document.head.append(more);

  // The three open questions, kept across resets and language changes.
  const opt = { wait: "fade", entry: "list", panel: "half" };
  const ICONS = {
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M8 7h11M8 12h11M8 17h11"/><circle cx="4.2" cy="7" r=".9" fill="currentColor"/><circle cx="4.2" cy="12" r=".9" fill="currentColor"/><circle cx="4.2" cy="17" r=".9" fill="currentColor"/></svg>',
    clock:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4h4M12 8v4.4l3 1.8"/></svg>',
    page: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3.5h8l3.5 3.5v13.5h-11.5zM15 3.5v3.5h3.5M10 12h6M10 15.5h6"/></svg>',
  };

  // What the tray shows after each event of this mock game. In the real game
  // this comes from the turn state, not from a table.
  const P = {
    you: ["你", "You"],
    max: ["麦克斯", "Max"],
    iris: ["艾瑞丝", "Iris"],
    leo: ["里奥", "Leo"],
    cole: ["科尔", "Cole"],
  };
  const ORDER = ["you", "max", "iris", "leo", "cole"];
  const TRAY = [
    { now: "turn" },
    { now: "wait", who: "max" },
    { now: "wait", who: "iris" },
    { now: "wait", who: "leo" },
    { now: "wait", who: "max" },
    { now: "ask", who: "leo" },
    { now: "turn" },
    { now: "turn", solve: true },
    { now: "wait", who: "iris" },
  ];
  function tray(ctx, n, arrived) {
    const { t } = ctx,
      s = TRAY[n],
      el = ctx.phone.querySelector(".dockbar");
    const dots =
      '<span class="vt-dots' +
      (ctx.reduced() ? "" : " vt-run") +
      '" aria-hidden="true"><b></b><b></b><b></b></span>';
    const now =
      s.now === "turn"
        ? "<strong>" + t("轮到你了", "Your turn") + "</strong>"
        : s.now === "ask"
          ? "<strong>" +
            t(P[s.who][0] + "想和你密谈", P[s.who][1] + " wants to whisper") +
            "</strong>"
          : "<strong>" +
            t("等待" + P[s.who][0] + "行动", "Waiting for " + P[s.who][1]) +
            "</strong>" +
            dots;
    const at = ORDER.indexOf(s.who);
    const acts =
      s.now === "ask"
        ? '<div class="vt-acts vt-two"><i>' +
          t("合作", "Cooperate") +
          "</i><i>" +
          t("背叛", "Betray") +
          "</i></div>"
        : s.now === "wait" && opt.wait === "order"
          ? '<div class="vt-order">' +
            ORDER.map(
              (k, j) =>
                '<i class="' +
                (j === at ? "vt-on" : j < at ? "vt-acted" : "") +
                '">' +
                t(...P[k]) +
                "</i>",
            ).join("") +
            "</div>"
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
      '<div class="vt-now' +
      (s.now === "wait" ? " vt-wait" : "") +
      '" role="status">' +
      now +
      "</div>" +
      acts;
    if (arrived && !ctx.reduced())
      el.querySelector(".vt-now strong").animate(
        [{ opacity: 0 }, { opacity: 1 }],
        { duration: 180, easing: EASE },
      );
  }

  function caption(ctx, s, arrived) {
    const { t } = ctx,
      entry = s.list[s.list.length - 1];
    ctx.phone
      .querySelectorAll(".vt-at")
      .forEach((el) => el.classList.remove("vt-at"));
    const cap = s.cap;
    const button =
      '<button type="button" class="vt-log' +
      (opt.entry === "text" ? " vt-text" : "") +
      '" aria-label="' +
      t("记录", "Log") +
      '">' +
      (opt.entry === "text" ? t("记录", "Log") : ICONS[opt.entry]) +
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
    sheet.className = "vt-sheet" + (opt.panel === "half" ? "" : " vt-full");
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-label", t("记录", "Log"));
    const grouped = opt.panel === "rounds";
    let round = 0;
    const rows = s.list
      .slice()
      .reverse()
      .map(({ e }) => {
        const head =
          grouped && e.round !== round
            ? "<h5>" + t("第 " + e.round + " 轮", "Round " + e.round) + "</h5>"
            : "";
        round = e.round;
        return (
          head +
          '<li class="' +
          (e.own ? "" : "vt-table") +
          '"><small>' +
          (grouped
            ? ""
            : t("第 " + e.round + " 轮", "Round " + e.round) + " · ") +
          t(...KIND[e.kind]) +
          (e.own ? "" : " · " + t("桌上", "At the table")) +
          "</small>" +
          t(...e.head) +
          (e.why ? "<small>" + t(...e.why) + "</small>" : "") +
          (e.body ? "<small>" + t(...e.body) + "</small>" : "") +
          "</li>"
        );
      })
      .join("");
    sheet.innerHTML =
      "<header><b>" +
      t("记录", "Log") +
      '</b><button type="button">' +
      t("关闭", "Close") +
      "</button></header><ol>" +
      (rows || "<li>" + t("还没有记录。", "Nothing recorded yet.") + "</li>") +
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
  // Switches for the three open questions, drawn above the phone.
  function options(ctx, s) {
    const { t } = ctx,
      unit = ctx.phone.parentElement;
    unit.querySelector(".vt-opts")?.remove();
    const groups = [
      [
        "wait",
        t("等待时", "Waiting"),
        [
          ["fade", t("按钮变淡", "Faded buttons")],
          ["order", t("行动顺序", "Turn order")],
        ],
      ],
      [
        "entry",
        t("记录入口", "Log button"),
        [
          ["list", ICONS.list],
          ["clock", ICONS.clock],
          ["page", ICONS.page],
          ["text", t("文字", "Text")],
        ],
      ],
      [
        "panel",
        t("记录面板", "Log panel"),
        [
          ["half", t("半屏", "Half")],
          ["full", t("全屏", "Full")],
          ["rounds", t("按轮分组", "By round")],
        ],
      ],
    ];
    const box = document.createElement("div");
    box.className = "vt-opts";
    box.innerHTML = groups
      .map(
        ([key, label, list]) =>
          "<div><span>" +
          label +
          "</span>" +
          list
            .map(
              ([v, text]) =>
                '<button type="button" data-k="' +
                key +
                '" data-v="' +
                v +
                '" aria-pressed="' +
                (opt[key] === v) +
                '">' +
                text +
                "</button>",
            )
            .join("") +
          "</div>",
      )
      .join("");
    unit.insertBefore(box, ctx.phone);
    box.onclick = (ev) => {
      const b = ev.target.closest("button");
      if (!b) return;
      opt[b.dataset.k] = b.dataset.v;
      options(ctx, s);
      caption(ctx, s, false);
      tray(ctx, s.n, false);
      if (b.dataset.k === "panel") openLog(ctx, s);
    };
  }

  registerVariant({
    key: "tray",
    name: ["记在原处 · 行动托盘", "In place, with an action tray"],
    by: "Owner's direction, on the game UX designer's idea",
    why: [
      "知道的事记在格子上，下面一句话说明最新的那一处。右上角打开记录。底部托盘只放行动：你能做什么、别人找你做什么、在等谁。上面三排开关用来比较几种做法。",
      "What you know is marked on the grid, with one caption for the newest mark. The log opens from the corner. The tray holds actions only: what you can do, what is asked of you, or who you are waiting for. The switches compare options.",
    ],
    mount(ctx) {
      ctx.info.innerHTML = '<div class="vt-cap" aria-live="polite"></div>';
      const s = { list: [], cap: ctx.info.firstElementChild, n: 0 };
      state.set(ctx.info, s);
      options(ctx, s);
      caption(ctx, s, false);
      tray(ctx, 0, false);
    },
    onEvent(e, ctx) {
      const s = state.get(ctx.info);
      ctx.overlay.querySelector(".vt-sheet")?.remove();
      s.list.push({ e, at: land(e, ctx) });
      s.n = e.n;
      caption(ctx, s, true);
      tray(ctx, e.n, true);
    },
  });
})();
