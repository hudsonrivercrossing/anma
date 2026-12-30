// One slip, one place. The latest event stays on a single card until the next
// one replaces it: no timer, no second surface. History is not a feed; it is a
// row of page dots grouped by round, stepped through with two thumb buttons.
(() => {
  const css = document.createElement("style");
  css.textContent = `
  .vm-wrap { height:100%; display:flex; flex-direction:column; justify-content:space-between; gap:6px; }
  .vm-card { flex:none; min-height:128px; max-height:calc(100% - 50px); overflow:hidden; padding:12px 14px; border-radius:14px; background:var(--panel); touch-action:pan-y; user-select:none; -webkit-user-select:none; }
  .vm-kick { display:flex; align-items:center; gap:7px; color:var(--soft); font-size:12px; font-variant-numeric:tabular-nums; }
  .vm-kick .vm-pos { margin-left:auto; }
  .vm-kick .vm-old { color:var(--accent); }
  .vm-head { display:block; margin-top:6px; font-size:18px; font-weight:600; line-height:1.35; text-wrap:balance; }
  .vm-sub { display:block; margin-top:5px; color:var(--soft); font-size:13px; line-height:1.45; }
  .vm-sub + .vm-sub { margin-top:1px; }
  .vm-none { color:var(--soft); font-size:14px; }
  .vm-dot { flex:none; width:8px; height:8px; border-radius:50%; background:var(--c); }
  .vm-dot[data-other] { background:none; box-shadow:inset 0 0 0 1.5px var(--c); }
  .vm-good { --c:var(--good); } .vm-bad { --c:var(--bad); } .vm-alert { --c:var(--accent); } .vm-plain { --c:var(--soft); }
  .vm-nav { flex:none; display:flex; align-items:center; height:44px; }
  .vm-btn { flex:none; width:44px; height:44px; padding:0; border:0; border-radius:12px; background:none; color:var(--ink); font:inherit; display:grid; place-items:center; cursor:pointer; -webkit-tap-highlight-color:transparent; transition:transform .12s ease-out, opacity .15s; }
  .vm-btn:active { transform:scale(.94); }
  .vm-btn:disabled { opacity:.28; cursor:default; }
  .vm-btn:focus-visible { outline:2px solid var(--accent); outline-offset:-4px; }
  .vm-btn svg { width:18px; height:18px; }
  .vm-rail { flex:1; min-width:0; display:flex; justify-content:center; align-items:flex-start; gap:14px; overflow:hidden; padding-top:6px; }
  .vm-grp { display:flex; flex-direction:column; align-items:center; gap:5px; }
  .vm-grp > span:first-child { display:flex; gap:6px; padding:3px; }
  .vm-grp small { color:var(--soft); font-size:10px; line-height:1; font-variant-numeric:tabular-nums; }
  .vm-grp .vm-dot { opacity:.6; }
  .vm-grp .vm-dot[aria-current] { opacity:1; outline:1.5px solid var(--ink); outline-offset:2px; }`;
  document.head.append(css);

  const KIND = {
    check: ["查验", "Check"],
    whisper: ["密谈", "Whisper"],
    leak: ["截获", "Intercept"],
    mask: ["面具", "Mask"],
    milestone: ["进度", "Progress"],
    miss: ["破案", "Solve"],
  };
  const chev = (d) =>
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    d +
    '"/></svg>';
  const dot = (e, cur) =>
    '<span class="vm-dot vm-' +
    e.tone +
    '"' +
    (e.own ? "" : " data-other") +
    (cur ? ' aria-current="true"' : "") +
    "></span>";
  const state = new WeakMap();

  function draw(ctx, dir) {
    const { t } = ctx,
      s = state.get(ctx),
      e = s.list[s.at];
    const card = ctx.info.querySelector(".vm-card"),
      rail = ctx.info.querySelector(".vm-rail");
    const [prev, next] = ctx.info.querySelectorAll(".vm-btn");
    prev.disabled = s.at <= 0;
    next.disabled = s.at >= s.list.length - 1;
    if (!e) return;
    const old = s.at < s.list.length - 1;
    card.innerHTML =
      '<div class="vm-kick">' +
      dot(e) +
      "<span>" +
      t("第 " + e.round + " 轮", "Round " + e.round) +
      " · " +
      t(...KIND[e.kind]) +
      "</span>" +
      '<span class="vm-pos' +
      (old ? " vm-old" : "") +
      '">' +
      (old ? t("旧 ", "Earlier ") : "") +
      (s.at + 1) +
      " / " +
      s.list.length +
      "</span></div>" +
      '<strong class="vm-head">' +
      t(...e.head) +
      "</strong>" +
      (e.why ? '<span class="vm-sub">' + t(...e.why) + "</span>" : "") +
      (e.body ? '<span class="vm-sub">' + t(...e.body) + "</span>" : "");
    // The rail shows at most five rounds, always including the one on the card.
    const rounds = [...new Set(s.list.map((x) => x.round))];
    const end = Math.max(
      Math.min(rounds.indexOf(e.round) + 2, rounds.length - 1),
      Math.min(4, rounds.length - 1),
    );
    const shown = rounds.slice(Math.max(0, end - 4), end + 1);
    rail.innerHTML = shown
      .map(
        (r) =>
          '<span class="vm-grp"><span>' +
          s.list
            .map((x, i) => (x.round === r ? dot(x, i === s.at) : ""))
            .join("") +
          "</span><small>" +
          r +
          "</small></span>",
      )
      .join("");
    if (ctx.reduced()) {
      if (dir)
        card.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120 });
      return;
    }
    const from =
      dir === "new"
        ? "translateY(8px) scale(.97)"
        : dir === "back"
          ? "translateX(-10px)"
          : dir === "fwd"
            ? "translateX(10px)"
            : null;
    if (from)
      card.animate(
        [
          { opacity: 0, transform: from },
          { opacity: 1, transform: "none" },
        ],
        {
          duration: dir === "new" ? 240 : 160,
          easing: "cubic-bezier(.32,.72,0,1)",
        },
      );
    if (dir === "new")
      rail.querySelector("[aria-current]")?.animate(
        [
          { opacity: 0, transform: "scale(.5)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 200, easing: "cubic-bezier(.32,.72,0,1)" },
      );
  }

  registerVariant({
    key: "mobile",
    name: ["一张纸条", "One slip"],
    by: "Mobile UI/UX designer",
    why: [
      "只有一个地方：最新一条一直留着，下一条来才换，不计时。往事是一排按轮分组的小点，用拇指翻。",
      "One place only: the latest stays until the next replaces it, no timer. The past is a row of dots grouped by round, paged by thumb.",
    ],
    mount(ctx) {
      const { t } = ctx,
        s = { list: [], at: -1 };
      state.set(ctx, s);
      ctx.info.style.overflow = "hidden";
      ctx.info.innerHTML =
        '<div class="vm-wrap"><div class="vm-card" aria-live="polite"><span class="vm-none">' +
        t(
          "还没有消息。车刚开。",
          "Nothing yet. The train has only just left.",
        ) +
        "</span></div>" +
        '<div class="vm-nav"><button class="vm-btn" type="button" disabled aria-label="' +
        t("上一条", "Earlier") +
        '">' +
        chev("M15 5l-7 7 7 7") +
        '</button><div class="vm-rail" aria-hidden="true"></div>' +
        '<button class="vm-btn" type="button" disabled aria-label="' +
        t("下一条", "Later") +
        '">' +
        chev("M9 5l7 7-7 7") +
        "</button></div></div>";
      const go = (d) => {
        const to = s.at + d;
        if (to < 0 || to >= s.list.length) return;
        s.at = to;
        draw(ctx, d < 0 ? "back" : "fwd");
      };
      const [prev, next] = ctx.info.querySelectorAll(".vm-btn");
      prev.onclick = () => go(-1);
      next.onclick = () => go(1);
      const card = ctx.info.querySelector(".vm-card");
      let x0 = null;
      card.onpointerdown = (ev) => (x0 = ev.clientX);
      card.onpointercancel = () => (x0 = null);
      card.onpointerup = (ev) => {
        const dx = x0 === null ? 0 : ev.clientX - x0;
        x0 = null;
        if (Math.abs(dx) > 40) go(dx > 0 ? -1 : 1);
      };
    },
    onEvent(e, ctx) {
      const s = state.get(ctx);
      s.list.push(e);
      s.at = s.list.length - 1;
      draw(ctx, "new");
    },
  });
})();
