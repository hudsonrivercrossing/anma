// The inbox tried in v57: no pop-up. The newest message sits large on top and
// earlier ones stack beneath it. Read-only.
(() => {
  const css = document.createElement("style");
  css.textContent = `
  .vi-top strong { display:block; font-size:17px; line-height:1.4; }
  .vi-top small, .vi-list small { display:block; color:var(--soft); font-size:13px; }
  .vi-top .r, .vi-list .r { color:var(--soft); font-size:12px; margin-right:6px; }
  .vi-list { list-style:none; margin:10px 0 0; padding:0; border-top:1px solid var(--edge); }
  .vi-list li { padding:7px 0; border-bottom:1px solid var(--edge); color:var(--soft); font-size:13px; }
  @keyframes viIn { from { opacity:0; transform:translateY(-8px); } }`;
  document.head.append(css);
  const line = (e, t) =>
    '<span class="r">' + t("第 " + e.round + " 轮", "R" + e.round) + "</span>";
  registerVariant({
    key: "inbox",
    name: ["收件箱", "Inbox"],
    by: "v57 trial",
    why: [
      "没有弹出。最新一条在最上面，之前的叠在下面，只读。",
      "No pop-up. Newest on top, earlier ones stacked beneath. Read-only.",
    ],
    mount(ctx) {
      ctx.info.innerHTML =
        '<div class="vi-top"></div><ol class="vi-list"></ol>';
    },
    onEvent(e, ctx) {
      const { t } = ctx;
      const top = ctx.info.querySelector(".vi-top"),
        list = ctx.info.querySelector(".vi-list");
      const prev = ctx.past[ctx.past.length - 1];
      if (prev)
        list.insertAdjacentHTML(
          "afterbegin",
          "<li>" + line(prev, t) + t(...prev.head) + "</li>",
        );
      top.innerHTML =
        line(e, t) +
        (e.why ? "<small>" + t(...e.why) + "</small>" : "") +
        "<strong>" +
        t(...e.head) +
        "</strong>" +
        (e.body ? "<small>" + t(...e.body) + "</small>" : "");
      top.style.animation = "none";
      void top.offsetWidth;
      if (!ctx.reduced())
        top.style.animation = "viIn 260ms cubic-bezier(.32,.72,0,1) both";
      ctx.info.scrollTop = 0;
    },
  });
})();
