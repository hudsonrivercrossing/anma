// Game UX take: nothing floats and nothing stacks. An event is written where
// it lives. A fact lands in its notebook cell, a read on a person lands on that
// person's row, progress lands on the counter. One caption directly under the
// grid says what the mark means and stays until the next event. Tap the caption
// to step back; the grid points at whatever that older entry changed.
(() => {
  const css = document.createElement("style");
  css.textContent = `
  .vg-note { display:block; width:100%; min-height:88px; margin:0; padding:8px 4px 10px; border:0; border-top:1px solid var(--edge); border-radius:0; background:none; color:var(--ink); font:inherit; text-align:left; cursor:pointer; -webkit-tap-highlight-color:transparent; touch-action:manipulation; }
  .vg-note:disabled { cursor:default; }
  .vg-note:focus-visible { outline:2px solid var(--accent); outline-offset:2px; border-radius:8px; }
  .vg-kick { display:flex; justify-content:space-between; gap:8px; font-size:12px; color:var(--soft); font-variant-numeric:tabular-nums; }
  .vg-kick b { font-weight:600; }
  .vg-kick .vg-good { color:var(--good); } .vg-kick .vg-bad { color:var(--bad); } .vg-kick .vg-alert { color:var(--accent); }
  .vg-head { display:block; margin-top:2px; font-size:17px; font-weight:600; line-height:1.4; text-wrap:balance; }
  .vg-note.vg-quiet .vg-head { font-size:15px; font-weight:400; }
  .vg-note small { display:block; margin-top:2px; color:var(--soft); font-size:13px; line-height:1.45; }
  .vg-old .vg-head { color:var(--soft); }
  .vg-old .vg-page { color:var(--accent); }
  .vg-empty { color:var(--soft); font-size:13px; padding-top:6px; }
  .phone .grid span.vg-at { box-shadow:inset 0 0 0 1.5px var(--accent); }
  .phone .grid span.h.vg-at { box-shadow:none; color:var(--ink); font-weight:600; }
  .phone .grid span.vg-auto { opacity:.55; }
  .phone .grid span.vg-doubt { outline:1px dashed var(--accent); outline-offset:-1px; }
  .phone .grid span.vg-seat { position:relative; }
  .vg-pip { position:absolute; top:2px; right:-3px; width:5px; height:5px; border-radius:50%; }
  .vg-pip.vg-bad { background:var(--bad); } .vg-pip.vg-good { background:var(--good); }
  .vg-pip.vg-alert { box-shadow:inset 0 0 0 1.5px var(--accent); }
  .phone .status span.vg-at { color:var(--accent); }`;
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
      el.className = (yes ? "y" : "n") + (derived ? " vg-auto" : "");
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
        el.classList.add("vg-seat");
        el.querySelector(".vg-pip")?.remove();
        el.insertAdjacentHTML(
          "beforeend",
          '<b class="vg-pip vg-' + h.pip + '"></b>',
        );
        fresh.push(el.lastElementChild);
      }
    }
    if (h.doubt)
      for (let r = 1; r < 5; r++)
        for (let c = 0; c < 6; c++) {
          const el = cell(ctx, r, c);
          if (el.classList.contains("n") && !el.classList.contains("vg-auto"))
            (el.classList.add("vg-doubt"), at.push(el));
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

  function show(ctx, arrived) {
    const s = state.get(ctx.info),
      { t } = ctx;
    const entry = s.list[s.i],
      e = entry.e,
      old = s.i < s.list.length - 1;
    ctx.phone
      .querySelectorAll(".vg-at")
      .forEach((el) => el.classList.remove("vg-at"));
    entry.at.forEach((el) => el.classList.add("vg-at"));
    const note = s.note;
    note.disabled = s.list.length < 2;
    note.className =
      "vg-note" + (e.own ? "" : " vg-quiet") + (old ? " vg-old" : "");
    note.setAttribute("aria-label", t("上一条消息", "Previous message"));
    note.innerHTML =
      '<span class="vg-kick"><span>' +
      t("第 " + e.round + " 轮", "Round " + e.round) +
      ' · <b class="vg-' +
      e.tone +
      '">' +
      t(...KIND[e.kind]) +
      "</b></span>" +
      (s.list.length > 1
        ? '<span class="vg-page">‹ ' +
          (s.i + 1) +
          " / " +
          s.list.length +
          "</span>"
        : "") +
      "</span>" +
      '<strong class="vg-head">' +
      t(...e.head) +
      "</strong>" +
      (e.why ? "<small>" + t(...e.why) + "</small>" : "") +
      (e.body ? "<small>" + t(...e.body) + "</small>" : "");
    if (!ctx.reduced())
      note.animate(
        arrived
          ? [
              { opacity: 0, transform: "translateY(4px)" },
              { opacity: 1, transform: "none" },
            ]
          : [{ opacity: 0.4 }, { opacity: 1 }],
        { duration: arrived ? 200 : 120, easing: EASE },
      );
  }

  registerVariant({
    key: "game",
    name: ["记在原处", "Written in place"],
    by: "Game UX designer",
    why: [
      "不弹出，不堆叠。事情直接记在它该在的地方：格子、那个人的名字、剩余数。下面只留一句说明，点一下往回翻。",
      "No pop-up, no stack. Each event is written where it lives: a cell, a name, the counter. One caption below; tap to step back.",
    ],
    mount(ctx) {
      ctx.info.innerHTML =
        '<button type="button" class="vg-note" disabled><span class="vg-empty">' +
        ctx.t(
          "暂时无事。有了会记在上面。",
          "Nothing yet. It gets written above.",
        ) +
        "</span></button>";
      const s = { list: [], i: 0, note: ctx.info.firstElementChild };
      state.set(ctx.info, s);
      s.note.onclick = () => {
        if (s.list.length < 2) return;
        s.i = s.i > 0 ? s.i - 1 : s.list.length - 1;
        show(ctx, false);
      };
    },
    onEvent(e, ctx) {
      const s = state.get(ctx.info);
      s.list.push({ e, at: land(e, ctx) });
      s.i = s.list.length - 1;
      show(ctx, true);
    },
  });
})();
