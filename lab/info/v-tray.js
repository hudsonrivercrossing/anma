// Written in place, taken further at the owner's direction.
// The notebook carries what you know: every result is marked on the grid, and
// one line under it says what the newest mark means. "Log" opens the earlier
// lines in place, like an inbox, each one as short as it can be. The bottom is
// an action tray and holds actions only: what you can do, what someone asks of
// you, or who you are waiting for.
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
  .phone .info:has(.vt-cap) { display:flex; flex-direction:column; overflow:hidden; }
  .vt-cap { flex:none; min-height:0; padding:8px 4px 4px; }
  .vt-kick { font-size:12px; }
  /* The log switch: a quiet line of text with a full-size hit area. */
  .vt-more { flex:none; align-self:flex-start; display:flex; align-items:center; gap:4px; min-height:44px; margin:-4px 0 -6px; padding:0 4px; border:0; background:none; color:var(--soft); font:inherit; font-size:13px; cursor:pointer; -webkit-tap-highlight-color:transparent; }
  .vt-more svg { width:12px; height:12px; transition:transform 200ms cubic-bezier(.32,.72,0,1); }
  .vt-more[aria-expanded="true"] svg { transform:rotate(180deg); }
  .vt-more:disabled { opacity:.45; cursor:default; }
  .vt-more:focus-visible { outline:2px solid var(--accent); outline-offset:-4px; border-radius:8px; }
  .vt-list { flex:1; min-height:0; overflow:auto; list-style:none; margin:0; padding:0 4px; border-top:1px solid var(--edge); }
  .vt-list[hidden] { display:none; }
  .vt-list li { padding:7px 0; border-bottom:1px solid var(--edge); color:var(--soft); font-size:13px; line-height:1.45; }
  .vt-list li span { margin-right:6px; font-variant-numeric:tabular-nums; }
  /* The tray holds actions only. */
  .vt-now { margin:0 0 8px; }
  .vt-dots { display:flex; gap:5px; align-items:center; }
  .vt-dots b { width:6px; height:6px; border-radius:50%; background:var(--soft); opacity:.3; }
  .vt-dots.vt-run b { animation:vtWait 1.5s ease-in-out infinite; }
  .vt-dots.vt-run b:nth-child(2) { animation-delay:.25s; }
  .vt-dots.vt-run b:nth-child(3) { animation-delay:.5s; }
  @keyframes vtWait { 0%, 60%, 100% { opacity:.3; } 30% { opacity:1; } }`;
  document.head.append(more);

  // What the tray shows after each event of this mock game. In the real game
  // this comes from the turn state, not from a table.
  const P = {
    max: ["麦克斯", "Max"],
    iris: ["艾瑞丝", "Iris"],
    leo: ["里奥", "Leo"],
  };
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
    const now =
      s.now === "turn"
        ? "<strong>" + t("轮到你了", "Your turn") + "</strong>"
        : s.now === "ask"
          ? "<strong>" +
            t(P[s.who][0] + "想和你密谈", P[s.who][1] + " wants to whisper") +
            "</strong>"
          : "<strong>" +
            t("等待" + P[s.who][0] + "行动", "Waiting for " + P[s.who][1]) +
            '</strong><span class="vt-dots' +
            (ctx.reduced() ? "" : " vt-run") +
            '" aria-hidden="true"><b></b><b></b><b></b></span>';
    // While waiting the buttons stay where they are, faded, so nothing moves.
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

  // One line per record: the round, then what happened. No working shown.
  const line = (e, t) =>
    "<span>" +
    t("第 " + e.round + " 轮", "R" + e.round) +
    "</span>" +
    t(...e.head);
  const CHEVRON =
    '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg>';
  function draw(ctx, s, arrived) {
    const { t } = ctx,
      newest = s.list[s.list.length - 1],
      earlier = s.list.slice(0, -1).reverse();
    ctx.phone
      .querySelectorAll(".vt-at")
      .forEach((el) => el.classList.remove("vt-at"));
    if (!newest) {
      s.cap.className = "vt-cap";
      s.cap.innerHTML =
        '<span class="vt-empty">' +
        t("暂时无事。有了会记在上面。", "Nothing yet. It gets written above.") +
        "</span>";
    } else {
      const e = newest.e;
      newest.at.forEach((el) => el.classList.add("vt-at"));
      s.cap.className = "vt-cap" + (e.own ? "" : " vt-quiet");
      s.cap.innerHTML =
        '<span class="vt-kick">' +
        t("第 " + e.round + " 轮", "Round " + e.round) +
        "</span>" +
        '<strong class="vt-head">' +
        t(...e.head) +
        "</strong>" +
        // The reason stays with the newest line only; older lines are bare.
        (e.why ? "<small>" + t(...e.why) + "</small>" : "");
      if (arrived && !ctx.reduced())
        s.cap.querySelector(".vt-head").animate(
          [
            { opacity: 0, transform: "translateY(4px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 200, easing: EASE },
        );
    }
    s.more.disabled = !earlier.length;
    s.more.setAttribute("aria-expanded", String(s.open && !!earlier.length));
    s.more.innerHTML = t("记录", "Log") + CHEVRON;
    s.listEl.hidden = !s.open || !earlier.length;
    s.listEl.innerHTML = earlier
      .map(({ e }) => "<li>" + line(e, t) + "</li>")
      .join("");
  }

  registerVariant({
    key: "tray",
    name: ["记在原处 · 行动托盘", "In place, with an action tray"],
    by: "Owner's direction, on the game UX designer's idea",
    why: [
      "知道的事记在格子上，下面一句话说明最新的那一处。点“记录”，更早的几条在原地展开，每条一行。底部托盘只放行动：你能做什么、别人找你做什么、在等谁。",
      "What you know is marked on the grid, with one line for the newest mark. Log opens the earlier lines in place, one line each. The tray holds actions only: what you can do, what is asked of you, or who you are waiting for.",
    ],
    mount(ctx) {
      ctx.info.innerHTML =
        '<div class="vt-cap" aria-live="polite"></div><button type="button" class="vt-more" aria-expanded="false"></button><ol class="vt-list" hidden></ol>';
      const s = {
        list: [],
        open: false,
        cap: ctx.info.children[0],
        more: ctx.info.children[1],
        listEl: ctx.info.children[2],
      };
      state.set(ctx.info, s);
      s.more.onclick = () => {
        s.open = !s.open;
        draw(ctx, s, false);
        if (s.open && !ctx.reduced())
          s.listEl.animate(
            [
              { opacity: 0, transform: "translateY(-6px)" },
              { opacity: 1, transform: "none" },
            ],
            { duration: 200, easing: EASE },
          );
      };
      draw(ctx, s, false);
      tray(ctx, 0, false);
    },
    onEvent(e, ctx) {
      const s = state.get(ctx.info);
      s.list.push({ e, at: land(e, ctx) });
      draw(ctx, s, true);
      tray(ctx, e.n, true);
    },
  });
})();
