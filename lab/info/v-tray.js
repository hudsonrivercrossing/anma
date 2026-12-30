// Written in place, with an action tray. Second pass, after four reviews.
//
// The notebook carries what you know: each result is stamped into its cell.
// One line under it says what the newest mark means, in a plain sentence, with
// the reason beneath. "Log" opens the earlier lines in place, one line each.
// The tray at the bottom holds actions only: what you can do, what someone
// asks of you, or who you are waiting for, with the time left.
//
// One thing moves at a time: the mark, then the sentence, then the tray. A
// whisper is the only event with a reveal, and a betrayal the only one that
// is loud.
//
// The switches above the phone try two open questions and show the game
// states the eight scripted events do not reach.
(() => {
  const EASE = "cubic-bezier(.32,.72,0,1)";
  const PRESS = "cubic-bezier(.22,.78,.24,1)";
  const css = document.createElement("style");
  css.textContent = `
  .vt-opts { display:grid; gap:6px; margin:0 0 10px; }
  .vt-opts div { display:flex; align-items:center; gap:4px; flex-wrap:wrap; font-size:12px; color:var(--soft); }
  .vt-opts span { min-width:4.5em; }
  .vt-opts button { min-height:32px; padding:0 9px; border-radius:8px; border:1px solid var(--line); background:none; color:var(--ink); font:inherit; font-size:12px; cursor:pointer; }
  .vt-opts button[aria-pressed="true"] { border-color:var(--accent); color:var(--accent); }
  .unit:has(.vt-opts) .why { min-height:0; }

  /* Notebook marks. Gold means newest and nothing else. */
  .phone .grid span.vt-at { box-shadow:inset 0 0 0 1.5px var(--accent); }
  .phone .grid span.h.vt-at { color:var(--ink); }
  .phone .grid span.vt-auto { color:var(--soft); }
  .phone .grid span.vt-doubt { outline:1px dashed var(--soft); outline-offset:-1px; }
  .phone .grid span.vt-doubt::after { content:"?"; position:absolute; top:0; right:3px; font-size:9px; color:var(--soft); }
  .phone .grid span { position:relative; }
  .phone .grid span b { font-weight:inherit; }
  .vt-mask { position:absolute; left:0; top:6px; width:13px; height:13px; color:var(--soft); }
  .phone .grid span.vt-masked { padding-left:13px; }
  .vt-mask svg { display:block; width:100%; height:100%; }
  .vt-strip { position:absolute; top:4px; left:12px; right:12px; padding:5px 10px; border-radius:8px; background:var(--panel); border:1px solid var(--edge); font-size:12px; color:var(--soft); }

  /* The line under the notebook. Its height is fixed so nothing below moves. */
  .phone .info:has(.vt-cap) { display:flex; flex-direction:column; overflow:hidden; }
  .vt-cap { flex:none; height:118px; padding:8px 4px 0; border-top:1px solid var(--edge); overflow:hidden; }
  .vt-kick { display:flex; align-items:center; gap:8px; min-height:22px; font-size:12px; color:var(--soft); font-variant-numeric:tabular-nums; }
  .vt-duel { display:inline-flex; gap:5px; }
  .vt-duel em { font-style:normal; padding:1px 7px; border-radius:6px; border:1px solid var(--edge); font-weight:600; color:var(--ink); backface-visibility:hidden; }
  .vt-duel em.vt-c { color:var(--good); } .vt-duel em.vt-b { color:var(--bad); }
  .vt-head { display:block; margin-top:2px; font-size:17px; font-weight:600; line-height:1.4; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .vt-cap.vt-quiet .vt-head { font-size:15px; font-weight:500; }
  .vt-cap.vt-loud .vt-head { color:var(--bad); }
  .vt-why { display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; margin-top:2px; color:var(--soft); font-size:13px; line-height:1.45; text-wrap:pretty; }
  .vt-empty { color:var(--soft); font-size:13px; padding-top:6px; }

  /* The log switch: a quiet line of text with a full-size hit area. */
  .vt-more { flex:none; align-self:flex-start; display:flex; align-items:center; gap:4px; min-height:44px; margin:-8px 0 -6px; padding:0 4px; border:0; background:none; color:var(--soft); font:inherit; font-size:13px; cursor:pointer; touch-action:manipulation; -webkit-tap-highlight-color:transparent; }
  .vt-more:active { color:var(--ink); }
  .vt-more svg { width:12px; height:12px; transition:transform 200ms ${EASE}; }
  .vt-more[aria-expanded="true"] svg { transform:rotate(180deg); }
  .vt-more:disabled { color:var(--line); cursor:default; }
  .vt-more:focus-visible { outline:2px solid var(--ink); outline-offset:2px; border-radius:8px; }
  .vt-list { flex:1; min-height:0; overflow:auto; list-style:none; margin:0; padding:0 4px 18px; border-top:1px solid var(--edge);
    -webkit-mask-image:linear-gradient(#000 calc(100% - 22px), transparent); mask-image:linear-gradient(#000 calc(100% - 22px), transparent);
    opacity:0; transform:translateY(-6px); visibility:hidden; transition:opacity 150ms ease-in, transform 150ms ease-in, visibility 0s 150ms; }
  .vt-list.vt-open { opacity:1; transform:none; visibility:visible; transition:opacity 200ms ${EASE}, transform 200ms ${EASE}, visibility 0s; }
  .vt-list li { display:grid; grid-template-columns:3.6em 1fr; padding:7px 0; border-bottom:1px solid var(--edge); color:var(--soft); font-size:13px; line-height:1.45; }
  .vt-list li span { font-variant-numeric:tabular-nums; }
  .vt-still .vt-more svg, .vt-still .vt-list { transition:none; }

  /* The tray. Actions only; its height never changes. */
  .phone .dockbar.vt-tray { display:block; height:104px; padding:10px 12px 12px; background:var(--panel); border-top:1px solid var(--edge); border-radius:16px 16px 0 0; }
  .vt-now { display:flex; align-items:center; gap:10px; height:24px; margin:0 0 8px; }
  .vt-now strong { flex:1; min-width:0; font-size:15px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .vt-now.vt-wait strong { font-weight:500; color:var(--soft); }
  .vt-time { font-size:13px; color:var(--soft); font-variant-numeric:tabular-nums; }
  .vt-acts { display:grid; grid-template-columns:repeat(3,1fr); gap:6px; }
  .vt-acts.vt-two { grid-template-columns:repeat(2,1fr); gap:12px; }
  .vt-acts.vt-four { grid-template-columns:repeat(4,1fr); }
  .vt-acts button { min-height:46px; padding:0 4px; border-radius:10px; background:var(--bg); border:1px solid var(--edge); color:var(--ink); font:inherit; font-weight:600; font-size:14px; cursor:pointer; touch-action:manipulation; }
  .vt-acts button.vt-gold { background:var(--primary); color:var(--on-primary); border-color:transparent; }
  .vt-acts button:disabled { color:var(--line); border-color:var(--edge); background:none; cursor:default; }
  .vt-chip { font-style:normal; padding:1px 7px; border-radius:6px; border:1px solid var(--edge); font-size:12px; font-weight:600; color:var(--good); }
  /* Waiting, as dots. */
  .vt-dots { display:flex; gap:5px; align-items:center; }
  .vt-dots b { width:6px; height:6px; border-radius:50%; background:var(--soft); opacity:.35; }
  .vt-dots.vt-run b { animation:vtDots 1.5s ease-in-out infinite; }
  .vt-dots.vt-run b:nth-child(2) { animation-delay:.25s; }
  .vt-dots.vt-run b:nth-child(3) { animation-delay:.5s; }
  @keyframes vtDots { 0%, 60%, 100% { opacity:.35; } 30% { opacity:1; } }
  /* Waiting, as a station going past the window. */
  .vt-rail { position:relative; width:40px; height:2px; overflow:hidden; }
  .vt-rail::before { content:""; position:absolute; inset:.5px 0; background:var(--line); }
  .vt-rail b { position:absolute; left:0; top:0; width:6px; height:2px; background:var(--soft); opacity:.8; }
  .vt-rail.vt-run b { animation:vtRail 3s linear infinite; }
  @keyframes vtRail { 0% { transform:translateX(0); opacity:0; } 16% { opacity:.8; } 64% { opacity:.8; } 80% { transform:translateX(34px); opacity:0; } 100% { transform:translateX(34px); opacity:0; } }
  @media (prefers-reduced-motion: reduce) { .vt-dots b, .vt-rail b { animation:none !important; } .vt-more svg, .vt-list { transition:none !important; } }
  .vt-still .vt-dots b, .vt-still .vt-rail b { animation:none !important; }

  /* The solve form covers the lower part; it is the one thing too big for the tray. */
  .vt-form { position:absolute; left:0; right:0; bottom:0; top:196px; display:flex; flex-direction:column; gap:8px; padding:12px; background:var(--panel); border-top:1px solid var(--edge); border-radius:16px 16px 0 0; }
  .vt-form h6 { margin:0; font-size:15px; }
  .vt-form ul { list-style:none; margin:0; padding:0; display:grid; gap:4px; }
  .vt-form li { display:flex; justify-content:space-between; align-items:center; min-height:34px; padding:0 10px; border-radius:8px; background:var(--bg); font-size:14px; }
  .vt-form li b { font-weight:600; }
  .vt-form li.vt-open-slot { box-shadow:inset 0 0 0 1.5px var(--accent); }
  .vt-form .vt-acts { margin-top:auto; }`;
  document.head.append(css);

  const MASK =
    '<svg viewBox="0 0 64 64" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="M5 23c9-5 19-5 27 1 8-6 18-6 27-1 0 13-6 21-15 21-6 0-9-4-12-9-3 5-6 9-12 9C11 44 5 36 5 23ZM14 31a7 4.5 0 1 0 14 0a7 4.5 0 1 0-14 0ZM36 31a7 4.5 0 1 0 14 0a7 4.5 0 1 0-14 0Z"/></svg>';
  const CHEVRON =
    '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg>';

  // The script, in this variant's own words: a plain sentence for what
  // happened and, where it helps, one for why or what it cost.
  // Rows: 0 you, 1 Max, 2 Iris, 3 Leo, 4 Cole. Columns: A to F.
  const B = (x) => (typeof animal === "function" ? animal(x) : "");
  const SCRIPT = {
    1: {
      own: true,
      head: [
        "里奥不是" + B("B") + "黑熊。",
        "Leo is not the " + B("B") + "Bear.",
      ],
      no: [3, 1],
    },
    2: {
      own: true,
      loud: true,
      duel: ["C", "B", "max"],
      seat: 1,
      head: ["麦克斯背叛了你。", "Max betrayed you."],
      why: [
        "你选了合作，他没有。你交出去的那条：里奥不是黑熊。",
        "You chose to cooperate. He did not. What you handed over: Leo is not the Bear.",
      ],
    },
    3: {
      own: false,
      seat: 3,
      mask: true,
      doubt: [[3, 1]],
      head: ["里奥抽到了面具。", "Leo drew the Mask."],
      why: [
        "他可能已经换了身份。你记下的“里奥不是黑熊”要重新确认。",
        "He may have swapped roles. Your note that Leo is not the Bear needs checking again.",
      ],
    },
    4: {
      own: true,
      head: ["科尔就是" + B("F") + "赤狐。", "Cole is the " + B("F") + "Fox."],
      yes: [4, 5],
    },
    5: {
      own: true,
      yes: [1, 3],
      head: [
        "你截获了麦克斯的身份：" + B("D") + "白鹿。",
        "You intercepted Max's role: the " + B("D") + "Deer.",
      ],
      why: [
        "艾瑞丝和麦克斯互相背叛，他的身份漏到了你这里。",
        "Iris and Max betrayed each other, and his role leaked to you.",
      ],
    },
    6: {
      own: true,
      duel: ["C", "C", "leo"],
      no: [3, 2],
      head: [
        "里奥告诉你：他不是" + B("C") + "乌鸦。",
        "Leo told you he is not the " + B("C") + "Crow.",
      ],
      why: [
        "你们都选了合作。你告诉他的是：科尔是赤狐。",
        "You both cooperated. What you told him: Cole is the Fox.",
      ],
    },
    7: {
      own: true,
      counter: true,
      head: ["只剩两种可能了。", "Two possibilities left."],
      why: [
        "可以破案了，也可以再查一次。",
        "You can solve now, or check once more.",
      ],
    },
    8: {
      own: false,
      seat: 1,
      head: ["麦克斯猜错了。", "Max guessed wrong."],
      why: ["下一轮他不能破案。", "He cannot solve next round."],
    },
  };
  const P = {
    max: ["麦克斯", "Max"],
    iris: ["艾瑞丝", "Iris"],
    leo: ["里奥", "Leo"],
    cole: ["科尔", "Cole"],
  };
  // What the tray shows after each event. In the game this is the turn state.
  const TRAY = [
    { now: "turn", time: 60 },
    { now: "wait", who: "max" },
    { now: "wait", who: "iris" },
    { now: "wait", who: "cole" },
    { now: "wait", who: "max" },
    { now: "ask", who: "leo", time: 30 },
    { now: "turn", time: 60 },
    { now: "turn", time: 52, solve: true },
    { now: "wait", who: "iris" },
  ];

  const opt = { wait: "dots", stamp: "press" };
  const state = new WeakMap();
  const spans = (ctx) => ctx.phone.querySelectorAll(".grid span");
  const cell = (ctx, r, c) => spans(ctx)[7 + r * 7 + 1 + c];
  const seat = (ctx, r) => spans(ctx)[7 + r * 7];
  const still = (ctx) => ctx.reduced();
  const play = (ctx, el, frames, o) =>
    still(ctx) || !el ? null : el.animate(frames, o);

  // Write the event into the notebook. Returns the one place gold points at.
  function land(n, ctx) {
    const h = SCRIPT[n],
      fresh = [],
      auto = [];
    let at = null;
    const put = (r, c, yes, derived) => {
      const el = cell(ctx, r, c);
      if (!el || el.classList.contains("y") || el.classList.contains("n"))
        return el;
      el.className = (yes ? "y" : "n") + (derived ? " vt-auto" : "");
      el.innerHTML = "<b>" + (yes ? "✓" : "×") + "</b>";
      (derived ? auto : fresh).push(el.firstChild);
      return el;
    };
    if (h.no) at = put(h.no[0], h.no[1], false);
    if (h.yes) {
      const [r, c] = h.yes;
      at = put(r, c, true);
      for (let i = 0; i < 6; i++) if (i !== c) put(r, i, false, true);
      for (let j = 0; j < 5; j++) if (j !== r) put(j, c, false, true);
    }
    // Something about a person, with no cell of its own, points at their name.
    if (!at && h.seat != null) at = seat(ctx, h.seat);
    if (h.mask) {
      const el = seat(ctx, h.seat);
      el.classList.add("vt-masked");
      if (!el.querySelector(".vt-mask"))
        el.insertAdjacentHTML(
          "beforeend",
          '<i class="vt-mask" title="' +
            ctx.t("抽到过面具", "Drew the Mask") +
            '">' +
            MASK +
            "</i>",
        );
    }
    for (const [r, c] of h.doubt || [])
      cell(ctx, r, c).classList.add("vt-doubt");
    if (h.counter) at = ctx.phone.querySelector(".status .k").parentElement;
    // The mark is pressed in like a stamp. Only its glyph moves, never the cell.
    const from = opt.stamp === "press" ? 1.12 : 0.96;
    for (const el of fresh)
      play(
        ctx,
        el,
        [
          { opacity: 0, transform: "scale(" + from + ")" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 240, easing: PRESS },
      );
    for (const el of auto)
      play(ctx, el, [{ opacity: 0 }, { opacity: 1 }], {
        duration: 150,
        delay: 140,
        easing: EASE,
        fill: "backwards",
      });
    return at;
  }

  const waiting = (ctx) =>
    opt.wait === "rail"
      ? '<span class="vt-rail' +
        (still(ctx) ? "" : " vt-run") +
        '" aria-hidden="true"><b></b></span>'
      : '<span class="vt-dots' +
        (still(ctx) ? "" : " vt-run") +
        '" aria-hidden="true"><b></b><b></b><b></b></span>';
  const clock = (ctx, sec) =>
    '<span class="vt-time">' + ctx.t(sec + " 秒", sec + "s") + "</span>";

  // The tray is drawn from a small description so every state uses one shape.
  function tray(ctx, d) {
    const el = ctx.phone.querySelector(".dockbar");
    el.className = "dockbar vt-tray";
    el.innerHTML =
      '<div class="vt-now' +
      (d.wait ? " vt-wait" : "") +
      '"><strong>' +
      d.title +
      "</strong>" +
      (d.extra || "") +
      (d.wait ? waiting(ctx) : "") +
      (d.time ? clock(ctx, d.time) : "") +
      "</div>" +
      '<div class="vt-acts' +
      (d.acts.length === 2
        ? " vt-two"
        : d.acts.length === 4
          ? " vt-four"
          : "") +
      '">' +
      d.acts
        .map(
          (a) =>
            '<button type="button"' +
            (d.wait ? " disabled" : "") +
            (a.gold ? ' class="vt-gold"' : "") +
            ">" +
            a.label +
            "</button>",
        )
        .join("") +
      "</div>";
  }
  function turnTray(ctx, n) {
    const { t } = ctx,
      s = TRAY[n];
    const three = (solve) => [
      { label: t("查验", "Check") },
      { label: t("密谈", "Whisper") },
      { label: t("破案", "Solve"), gold: solve },
    ];
    if (s.now === "ask")
      return tray(ctx, {
        title: t(P[s.who][0] + "想和你密谈", P[s.who][1] + " wants to whisper"),
        time: s.time,
        acts: [
          { label: t("合作", "Cooperate") },
          { label: t("背叛", "Betray") },
        ],
      });
    if (s.now === "wait")
      return tray(ctx, {
        title: t("等待" + P[s.who][0] + "行动", "Waiting for " + P[s.who][1]),
        wait: true,
        acts: three(false),
      });
    tray(ctx, {
      title: t("轮到你了", "Your turn"),
      time: s.time,
      acts: three(s.solve),
    });
  }

  function draw(ctx, s, arrived) {
    const { t } = ctx,
      newest = s.list[s.list.length - 1],
      earlier = s.list.slice(0, -1).reverse();
    ctx.info.classList.toggle("vt-still", still(ctx));
    ctx.phone
      .querySelectorAll(".vt-at")
      .forEach((el) => el.classList.remove("vt-at"));
    if (!newest) {
      s.cap.className = "vt-cap";
      s.cap.innerHTML =
        '<span class="vt-empty">' +
        t(
          "还没有消息。有了会记在上面的格子里。",
          "Nothing yet. It gets marked in the notebook above.",
        ) +
        "</span>";
    } else {
      const h = SCRIPT[newest.n];
      newest.at?.classList.add("vt-at");
      const word = (x) =>
        x === "C" ? t("合作", "Cooperate") : t("背叛", "Betray");
      s.cap.className =
        "vt-cap" + (h.own ? "" : " vt-quiet") + (h.loud ? " vt-loud" : "");
      s.cap.innerHTML =
        '<span class="vt-kick">' +
        t("第 " + newest.round + " 轮", "Round " + newest.round) +
        (h.duel
          ? '<span class="vt-duel"><em class="vt-' +
            h.duel[0].toLowerCase() +
            '">' +
            t("你", "You") +
            " · " +
            word(h.duel[0]) +
            '</em><em class="vt-' +
            h.duel[1].toLowerCase() +
            '">' +
            t(...P[h.duel[2]]) +
            " · " +
            word(h.duel[1]) +
            "</em></span>"
          : "") +
        "</span>" +
        '<strong class="vt-head">' +
        t(...h.head) +
        "</strong>" +
        (h.why ? '<span class="vt-why">' + t(...h.why) + "</span>" : "");
      if (arrived) {
        // A whisper turns its two choices over first; the sentence follows.
        const chips = s.cap.querySelectorAll(".vt-duel em");
        chips.forEach((el) =>
          play(
            ctx,
            el,
            [
              { transform: "rotateX(90deg)", opacity: 0 },
              { transform: "none", opacity: 1 },
            ],
            { duration: 260, easing: EASE },
          ),
        );
        const lag = chips.length ? 300 : 240;
        const head = s.cap.querySelector(".vt-head");
        play(
          ctx,
          head,
          h.loud
            ? [
                { opacity: 0, transform: "scale(1.12)" },
                { opacity: 1, transform: "none" },
              ]
            : [{ opacity: 0 }, { opacity: 1 }],
          {
            duration: h.loud ? 240 : 150,
            delay: lag,
            easing: h.loud ? PRESS : EASE,
            fill: "backwards",
          },
        );
        play(
          ctx,
          s.cap.querySelector(".vt-why"),
          [{ opacity: 0 }, { opacity: 1 }],
          { duration: 150, delay: lag + 80, easing: EASE, fill: "backwards" },
        );
        // Being betrayed is the one loud beat: his name flinches.
        if (h.loud)
          play(
            ctx,
            newest.at,
            [
              { transform: "none" },
              { transform: "translateX(-3px)" },
              { transform: "translateX(2px)" },
              { transform: "none" },
            ],
            { duration: 260, delay: lag, easing: "ease-out" },
          );
      }
    }
    s.more.disabled = !earlier.length;
    const open = s.open && !!earlier.length;
    s.more.setAttribute("aria-expanded", String(open));
    s.more.innerHTML = t("记录", "Log") + CHEVRON;
    s.listEl.classList.toggle("vt-open", open);
    s.listEl.inert = !open;
    s.listEl.innerHTML = earlier
      .map(
        (x) =>
          "<li><span>" +
          t("第 " + x.round + " 轮", "Round " + x.round) +
          "</span><span>" +
          t(...SCRIPT[x.n].head) +
          "</span></li>",
      )
      .join("");
  }

  // Game states the eight events never reach, each drawn where it would live.
  function sample(ctx, s, key) {
    const { t } = ctx;
    ctx.overlay.innerHTML = "";
    const cap = (head, why, loud) => {
      s.cap.className = "vt-cap" + (loud ? " vt-loud" : "");
      s.cap.innerHTML =
        '<span class="vt-kick">' +
        t("样例", "Sample") +
        '</span><strong class="vt-head">' +
        head +
        "</strong>" +
        (why ? '<span class="vt-why">' + why + "</span>" : "");
    };
    if (key === "pick") {
      cap(
        t("你抽到了" + B("B") + "黑熊。", "You drew the " + B("B") + "Bear."),
        t(
          "指一个人，看他是不是黑熊。",
          "Point at someone to see whether they are the Bear.",
        ),
      );
      tray(ctx, {
        title: t("查验谁？", "Check whom?"),
        time: 48,
        acts: ["max", "iris", "leo", "cole"].map((k) => ({
          label: t(...P[k]),
        })),
      });
    } else if (key === "locked") {
      cap(
        t("你已经选好了。", "You have chosen."),
        t(
          "两个人都选完，才会一起揭晓。",
          "Both choices are shown together once Leo has chosen.",
        ),
      );
      tray(ctx, {
        title: t("等待里奥决定", "Waiting for Leo to choose"),
        extra:
          '<em class="vt-chip">' + t("你 · 合作", "You · Cooperate") + "</em>",
        wait: true,
        acts: [
          { label: t("查验", "Check") },
          { label: t("密谈", "Whisper") },
          { label: t("破案", "Solve") },
        ],
      });
    } else if (key === "mask") {
      cap(
        t("你抽到了面具。", "You drew the Mask."),
        t(
          "可以和没人认领的那个身份对调，换之前看不到它是谁。只能现在决定。",
          "You may trade roles with the unclaimed one, unseen. Decide now or never.",
        ),
      );
      tray(ctx, {
        title: t("换不换身份？", "Swap roles?"),
        time: 26,
        acts: [
          { label: t("不换", "Keep mine") },
          { label: t("盲换", "Blind swap") },
        ],
      });
    } else if (key === "solve") {
      cap(
        t("把五个人和身份对上。", "Match all five to their roles."),
        t("已经确定的替你填好了。", "The ones you are sure of are filled in."),
      );
      const rows = [
        [t("你", "You"), "E", t("苍鹰", "Eagle")],
        [t("麦克斯", "Max"), "D", t("白鹿", "Deer")],
        [t("艾瑞丝", "Iris"), "", ""],
        [t("里奥", "Leo"), "", ""],
        [t("科尔", "Cole"), "F", t("赤狐", "Fox")],
      ];
      const form = document.createElement("div");
      form.className = "vt-form";
      form.innerHTML =
        "<h6>" +
        t("破案", "Solve") +
        "</h6><ul>" +
        rows
          .map(
            (r, j) =>
              '<li class="' +
              (j === 2 ? "vt-open-slot" : "") +
              '"><span>' +
              r[0] +
              "</span><b>" +
              (r[1] ? B(r[1]) + r[2] : "?") +
              "</b></li>",
          )
          .join("") +
        '</ul><div class="vt-acts vt-four">' +
        ["A", "B", "C"]
          .map((x) => '<button type="button">' + B(x) + "</button>")
          .join("") +
        '<button type="button" disabled>' +
        t("提交", "Submit") +
        "</button></div>";
      ctx.overlay.append(form);
      play(
        ctx,
        form,
        [
          { transform: "translateY(24px)", opacity: 0 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 240, easing: EASE },
      );
    } else if (key === "miss") {
      cap(
        t("你猜错了。", "You guessed wrong."),
        t(
          "别人只知道你猜错了，不知道你猜的是什么。下一轮你不能破案。",
          "The others know only that you missed, not what you guessed. You cannot solve next round.",
        ),
        true,
      );
      tray(ctx, {
        title: t("等待麦克斯行动", "Waiting for Max"),
        wait: true,
        acts: [
          { label: t("查验", "Check") },
          { label: t("密谈", "Whisper") },
          { label: t("破案", "Solve") },
        ],
      });
      play(
        ctx,
        s.cap.querySelector(".vt-head"),
        [
          { opacity: 0, transform: "scale(1.12)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 240, easing: PRESS },
      );
    } else if (key === "bot") {
      // Laid over the status row, so the notebook does not move.
      ctx.overlay.insertAdjacentHTML(
        "beforeend",
        '<div class="vt-strip" role="status">' +
          t(
            "你掉线了，电脑正在替你行动。",
            "You are offline. A bot is playing for you.",
          ) +
          "</div>",
      );
      cap(
        t("电脑替你查验了艾瑞丝。", "The bot checked Iris for you."),
        t(
          "结果照常记在格子里。",
          "The result is marked in the notebook as usual.",
        ),
      );
      tray(ctx, {
        title: t("回来接手？", "Take over again?"),
        acts: [
          { label: t("我回来了", "I am back"), gold: true },
          { label: t("让它继续", "Let it play") },
        ],
      });
    }
  }

  // Switches for what is still open, and for the states the script skips.
  function options(ctx, s) {
    const { t } = ctx,
      unit = ctx.phone.parentElement;
    unit.querySelector(".vt-opts")?.remove();
    const groups = [
      [
        "wait",
        t("等待指示", "Waiting"),
        [
          ["dots", t("三个圆点", "Three dots")],
          ["rail", t("站台掠过", "Passing station")],
        ],
      ],
      [
        "stamp",
        t("盖章幅度", "Stamp"),
        [
          ["press", t("压下来 1.12", "Pressed, 1.12")],
          ["soft", t("轻落 0.96", "Soft, 0.96")],
        ],
      ],
      [
        "sample",
        t("其他状态", "Other states"),
        [
          ["pick", t("选查验对象", "Pick a target")],
          ["locked", t("已选好等对方", "Chosen, waiting")],
          ["mask", t("面具决定", "Mask choice")],
          ["solve", t("破案表单", "Solve form")],
          ["miss", t("我猜错了", "My miss")],
          ["bot", t("电脑代打", "Bot playing")],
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
                (key === "sample" ? s.sample === v : opt[key] === v) +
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
      if (b.dataset.k === "sample") {
        s.sample = s.sample === b.dataset.v ? "" : b.dataset.v;
        if (s.sample) sample(ctx, s, s.sample);
        else restore(ctx, s);
      } else {
        opt[b.dataset.k] = b.dataset.v;
        if (!s.sample) turnTray(ctx, s.n);
        else sample(ctx, s, s.sample);
      }
      options(ctx, s);
    };
  }
  function restore(ctx, s) {
    ctx.overlay.innerHTML = "";
    draw(ctx, s, false);
    turnTray(ctx, s.n);
  }

  registerVariant({
    key: "tray",
    name: ["记在原处 · 行动托盘", "In place, with an action tray"],
    by: "Owner's direction · second pass after four reviews",
    why: [
      "知道的事盖在格子上，下面一句话说清最新的那一处和原因。“记录”在原地展开更早的几条。底部托盘只放行动和剩余时间。只有密谈有揭晓，只有被背叛是响的。",
      "What you know is stamped on the grid; one sentence below says what the newest mark means and why. Log opens earlier lines in place. The tray holds actions and the time left. Only a whisper has a reveal, and only a betrayal is loud.",
    ],
    mount(ctx) {
      ctx.info.innerHTML =
        '<div class="vt-cap" aria-live="polite"></div><button type="button" class="vt-more" aria-expanded="false"></button><ol class="vt-list"></ol>';
      const s = {
        list: [],
        open: false,
        n: 0,
        sample: "",
        cap: ctx.info.children[0],
        more: ctx.info.children[1],
        listEl: ctx.info.children[2],
      };
      state.set(ctx.info, s);
      s.more.onclick = () => {
        s.open = !s.open;
        draw(ctx, s, false);
      };
      options(ctx, s);
      draw(ctx, s, false);
      turnTray(ctx, 0);
    },
    onEvent(e, ctx) {
      const s = state.get(ctx.info);
      if (s.sample) {
        s.sample = "";
        ctx.overlay.innerHTML = "";
        options(ctx, s);
      }
      s.list.push({ n: e.n, round: e.round, at: land(e.n, ctx) });
      s.n = e.n;
      draw(ctx, s, true);
      // The tray changes last, and later still after a betrayal.
      clearTimeout(s.timer);
      const hold = still(ctx) ? 0 : SCRIPT[e.n].loud ? 900 : 600;
      s.timer = setTimeout(
        () => !s.sample && s.n === e.n && turnTray(ctx, e.n),
        hold,
      );
    },
  });
})();
