// The game as it ships: a timed notice above the dock, and one panel under the
// notebook that always shows the latest result only.
(() => {
  const css = document.createElement("style");
  css.textContent = `
  .vo-latest strong { display:block; font-size:17px; line-height:1.4; }
  .vo-latest small { display:block; color:var(--soft); font-size:13px; margin-top:2px; }
  .vo-latest .r { color:var(--soft); font-size:12px; }
  .vo-toast { position:absolute; left:16px; right:16px; bottom:74px; padding:11px 14px 13px; border-radius:14px; background:var(--panel); border:1px solid var(--edge); box-shadow:0 9px 28px #0005; text-align:center; font-weight:600; cursor:pointer; user-select:none; -webkit-user-select:none; }
  .vo-toast small { display:block; font-weight:400; color:var(--soft); font-size:13px; }
  .vo-toast i { position:absolute; left:16px; right:16px; bottom:5px; height:2px; border-radius:2px; background:var(--soft); opacity:.5; transform-origin:0 50%; }
  .vo-lit { background: color-mix(in oklab, var(--accent) 14%, transparent); border-radius:10px; box-shadow:0 0 0 6px color-mix(in oklab, var(--accent) 14%, transparent); }
  .vo-latest { transition: background-color .6s, box-shadow .6s; }`;
  document.head.append(css);
  registerVariant({
    key: "original",
    name: ["原版", "Original"],
    by: "v56 · in the game today",
    why: [
      "提示条弹出几秒后消失，下方只留最新一条。之前的要去“记录”里找。",
      "A notice pops up and leaves; the panel keeps only the latest. Older ones live in the log.",
    ],
    mount(ctx) {
      ctx.info.innerHTML = '<div class="vo-latest"></div>';
    },
    onEvent(e, ctx) {
      const { t } = ctx;
      const panel = ctx.info.querySelector(".vo-latest");
      if (e.own)
        panel.innerHTML =
          '<span class="r">' +
          t("第 " + e.round + " 轮", "Round " + e.round) +
          "</span><strong>" +
          t(...e.head) +
          "</strong>" +
          (e.why ? "<small>" + t(...e.why) + "</small>" : "") +
          (e.body ? "<small>" + t(...e.body) + "</small>" : "");
      ctx.overlay.querySelector(".vo-toast")?.remove();
      const toast = document.createElement("div");
      toast.className = "vo-toast";
      toast.innerHTML =
        (e.why ? "<small>" + t(...e.why) + "</small>" : "") +
        t(...e.head) +
        (e.body ? "<small>" + t(...e.body) + "</small>" : "") +
        "<i></i>";
      ctx.overlay.append(toast);
      const hold = Math.min(
        6500,
        Math.max(1800, 900 + toast.innerText.length * 95),
      );
      const leave = () => {
        if (!toast.isConnected) return;
        panel.classList.add("vo-lit");
        setTimeout(() => panel.classList.remove("vo-lit"), 1600);
        toast.animate(
          [
            { opacity: 1, transform: "none" },
            {
              opacity: 0,
              transform: ctx.reduced() ? "none" : "translateY(-14px)",
            },
          ],
          { duration: 200, fill: "forwards" },
        ).onfinish = () => toast.remove();
      };
      if (!ctx.reduced())
        toast.animate(
          [
            { opacity: 0, transform: "translateY(10px) scale(.97)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 220, easing: "cubic-bezier(.32,.72,0,1)" },
        );
      const clock = toast.lastElementChild.animate(
        [{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }],
        { duration: hold, fill: "forwards" },
      );
      clock.onfinish = leave;
      toast.onpointerdown = () => clock.pause();
      toast.onpointerup = () => clock.play();
      toast.onclick = leave;
    },
  });
})();
