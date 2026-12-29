// One fixed slip. Every result is written into the same place, so the eye
// learns one spot. Nothing floats, nothing stacks, nothing is on a timer.
// Three fields that never change size: what just happened to you, the one
// before it, and what happened at the table. Only the field that received
// news moves, once, and the filled dot stays on it until the next news.
(() => {
  const ENTER = {
    duration: 200,
    delay: 60,
    easing: "cubic-bezier(0.32, 0.72, 0, 1)",
    fill: "backwards",
  };
  const EXIT = { duration: 140, easing: "ease-in", fill: "forwards" };
  const css = document.createElement("style");
  css.textContent = `
  .ve-slip { display:grid; gap:10px; font-variant-numeric:tabular-nums; }
  .ve-row { position:relative; display:grid; gap:4px; }
  .ve-row + .ve-row { padding-top:10px; border-top:1px solid color-mix(in oklab, var(--edge) 60%, transparent); }
  .ve-now { height:122px; align-content:start; }
  .ve-line { height:31px; grid-template-columns:58px minmax(0,1fr); gap:8px; align-items:center; }
  .ve-label { display:flex; align-items:center; gap:6px; height:16px; color:var(--soft); font-size:12px; line-height:16px; white-space:nowrap; }
  .ve-slip:lang(en) .ve-label { font-size:11px; letter-spacing:.06em; text-transform:uppercase; }
  .ve-dot { width:6px; height:6px; border-radius:50%; background:var(--soft); opacity:.35; transition:opacity 150ms ease; }
  .ve-fresh .ve-dot { opacity:1; }
  .ve-dot[data-tone=good] { background:var(--good); }
  .ve-dot[data-tone=bad] { background:var(--bad); }
  .ve-dot[data-tone=alert] { background:var(--accent); }
  .ve-slot { position:relative; min-width:0; }
  .ve-text, .ve-ghost { display:grid; gap:2px; min-width:0; }
  .ve-line .ve-text, .ve-line .ve-ghost { gap:0; }
  .ve-ghost { position:absolute; inset:0 0 auto 0; pointer-events:none; }
  .ve-head { margin:0; font-size:17px; font-weight:600; line-height:24px; color:var(--ink); text-wrap:balance; display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; overflow:hidden; }
  .ve-sub { margin:0; font-size:13px; line-height:18px; color:var(--soft); display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; overflow:hidden; }
  .ve-sub.ve-fact { color:var(--ink); -webkit-line-clamp:1; }
  .ve-empty { margin:0; font-size:13px; line-height:18px; color:var(--soft); }
  .ve-one { display:block; font-size:13px; line-height:20px; color:var(--soft); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .ve-fresh .ve-one { color:var(--ink); }
  .ve-table { height:49px; align-items:start; }
  .ve-table .ve-label { height:20px; }
  .ve-more { display:block; height:18px; font-size:13px; line-height:18px; color:var(--soft); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .ve-one .animal, .ve-sub .animal { width:15px; height:15px; vertical-align:-3px; }
  .ve-sr { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
  .ve-still .ve-dot { transition:none; }
  @media (prefers-reduced-motion: reduce) { .ve-dot { transition:none; } }`;
  document.head.append(css);

  const KIND = {
    check: ["查验", "Check"],
    whisper: ["密谈", "Whisper"],
    leak: ["截获", "Intercept"],
    mask: ["面具", "Mask"],
    milestone: ["进度", "Progress"],
    miss: ["破案", "Solve"],
  };

  // Replace a slot's content. The old text leaves as an inert ghost, shorter
  // and smaller than the enter; a newer event simply drops whatever is running.
  function write(slot, html, ctx, move) {
    const text = slot.querySelector(".ve-text");
    slot.querySelectorAll(".ve-ghost").forEach((g) => g.remove());
    text.getAnimations().forEach((a) => a.cancel());
    const had = text.childNodes.length > 0;
    if (move && had && !ctx.reduced()) {
      const ghost = text.cloneNode(true);
      ghost.className = "ve-ghost";
      ghost.setAttribute("aria-hidden", "true");
      slot.append(ghost);
      ghost.animate(
        [
          { opacity: 1, transform: "none" },
          { opacity: 0, transform: "translateY(-4px)" },
        ],
        EXIT,
      ).onfinish = () => ghost.remove();
    }
    text.innerHTML = html;
    if (move && !ctx.reduced())
      text.animate(
        [
          { opacity: 0, transform: "translateY(6px)" },
          { opacity: 1, transform: "none" },
        ],
        had ? ENTER : { ...ENTER, delay: 0 },
      );
  }

  registerVariant({
    key: "emil",
    name: ["固定回执", "The fixed slip"],
    by: "Design engineer, Emil's rules",
    why: [
      "只有一个地方，永远在同一个位置。新结果直接写进去，不弹、不叠、不计时；只有收到消息的那一栏动一下。",
      "One place that never moves. Results are written into it: no pop-up, no stack, no timer. Only the field that got news moves, once.",
    ],
    mount(ctx) {
      const { t } = ctx;
      ctx.info.innerHTML =
        '<div class="ve-slip" lang="' +
        t("zh", "en") +
        '">' +
        '<section class="ve-row ve-now"><div class="ve-label"><i class="ve-dot"></i><span class="ve-kind">' +
        t("你的结果", "Your result") +
        "</span></div>" +
        '<div class="ve-slot"><div class="ve-text"><p class="ve-empty">' +
        t(
          "还没有。查验或密谈之后，结果写在这里。",
          "Nothing yet. Check or whisper, and the result is written here.",
        ) +
        "</p></div></div></section>" +
        '<section class="ve-row ve-line ve-before"><div class="ve-label"><i class="ve-dot"></i>' +
        t("上一条", "Before") +
        '</div><div class="ve-slot"><div class="ve-text ve-one">—</div></div></section>' +
        '<section class="ve-row ve-line ve-table"><div class="ve-label"><i class="ve-dot"></i>' +
        t("桌上", "Table") +
        '</div><div class="ve-slot"><div class="ve-text"><span class="ve-one">—</span><span class="ve-more"></span></div></div></section>' +
        '<div class="ve-sr" role="status" aria-live="polite" aria-atomic="true"></div></div>';
      ctx.veOwn = null;
    },
    onEvent(e, ctx) {
      const { t } = ctx;
      const slip = ctx.info.querySelector(".ve-slip");
      const now = slip.querySelector(".ve-now"),
        before = slip.querySelector(".ve-before"),
        table = slip.querySelector(".ve-table");
      const round = t("第 " + e.round + " 轮", "Round " + e.round);
      slip.classList.toggle("ve-still", ctx.reduced());
      const target = e.own ? now : table;
      if (e.own) {
        if (ctx.veOwn)
          write(
            before.querySelector(".ve-slot"),
            t("第 " + ctx.veOwn.round + " 轮", "R" + ctx.veOwn.round) +
              " · " +
              t(...ctx.veOwn.head),
            ctx,
            false,
          );
        now.querySelector(".ve-kind").textContent =
          round + " · " + t(...KIND[e.kind]);
        write(
          now.querySelector(".ve-slot"),
          '<p class="ve-head">' +
            t(...e.head) +
            "</p>" +
            (e.body
              ? '<p class="ve-sub ve-fact">' + t(...e.body) + "</p>"
              : "") +
            (e.why ? '<p class="ve-sub">' + t(...e.why) + "</p>" : ""),
          ctx,
          true,
        );
        ctx.veOwn = e;
      } else {
        write(
          table.querySelector(".ve-slot"),
          '<span class="ve-one">' +
            t("第 " + e.round + " 轮", "R" + e.round) +
            " · " +
            t(...e.head) +
            '</span><span class="ve-more">' +
            (e.body ? t(...e.body) : "") +
            "</span>",
          ctx,
          true,
        );
      }
      target.querySelector(".ve-dot").dataset.tone = e.tone;
      now.classList.toggle("ve-fresh", target === now);
      table.classList.toggle("ve-fresh", target === table);
      const say = document.createElement("div");
      say.innerHTML =
        t(...e.head) +
        (e.body ? " " + t(...e.body) : "") +
        (e.why ? " " + t(...e.why) : "");
      slip.querySelector(".ve-sr").textContent = say.textContent;
    },
  });
})();
