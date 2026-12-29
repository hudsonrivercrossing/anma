// Design demos. Mock data only; nothing here talks to the game.
/* global animal, storyStamps, scenesByEvent */
(function () {
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const roleVar = {
    A: "albatross",
    B: "bear",
    C: "crow",
    D: "deer",
    E: "eagle",
    F: "fox",
  };
  const roleZh = { A: "信天翁", B: "黑熊", C: "乌鸦", D: "白鹿", E: "苍鹰", F: "赤狐" };
  const roleEn = { A: "Albatross", B: "Bear", C: "Crow", D: "Deer", E: "Eagle", F: "Fox" };
  const tone = (r) => "var(--role-" + roleVar[r] + ")";
  const emblem = (r, full) => '<span style="color:' + tone(r) + ';display:block;width:100%;height:100%">' + animal(r, full) + "</span>";
  const en = (s) => ' <span class="en">' + s + "</span>";

  const systemReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const reduced = () => systemReduced.matches || root.classList.contains("rm");

  let stampSerial = 0;
  function stamp(shape) {
    if (!shape) return "";
    const id = "stamp" + stampSerial++;
    const limbs = shape.limbs
      ? '<path d="' + shape.limbs + '" fill="none" stroke="currentColor" stroke-width="' + shape.lw + '" stroke-linecap="round" stroke-linejoin="round"/>'
      : "";
    return (
      '<svg aria-hidden="true" class="animal" viewBox="0 0 64 64"><mask id="' + id + '"><rect width="64" height="64" fill="#fff"/>' +
      (shape.cut ? '<path d="' + shape.cut + '"/>' : "") +
      (shape.gap ? '<path d="' + shape.gap + '" fill="none" stroke="#000" stroke-width="' + shape.gw + '" stroke-linecap="round"/>' : "") +
      '</mask><g mask="url(#' + id + ')">' +
      (shape.solid ? '<path fill="currentColor" d="' + shape.solid + '"/>' : "") +
      limbs +
      "</g></svg>"
    );
  }
  function story(title) {
    const i = scenesByEvent.findIndex((s) => s[1][0] === title);
    const s = scenesByEvent[i < 0 ? 0 : i];
    return { zh: s[1], en: s[2], stamp: storyStamps[i < 0 ? 0 : i] };
  }

  // A/B/C switch. Returns a setter.
  function seg(el, options, value, onChange) {
    el.setAttribute("role", "group");
    el.setAttribute("aria-label", "方案 Variant");
    el.innerHTML = options
      .map((o) => '<button type="button" data-v="' + o[0] + '"><b>' + o[1] + "</b><small>" + o[2] + "</small></button>")
      .join("");
    const paint = (v) => el.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === v)));
    el.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      paint(b.dataset.v);
      onChange(b.dataset.v);
    });
    paint(value);
  }
  function chips(el, options, value, onChange) {
    el.innerHTML = options.map((o) => '<button type="button" class="chip" data-v="' + o[0] + '">' + o[1] + en(o[2]) + "</button>").join("");
    const paint = (v) => el.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === v)));
    el.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      paint(b.dataset.v);
      onChange(b.dataset.v);
    });
    paint(value);
  }

  // ---------- Demo 1: progress ----------
  const TOTAL = 720;
  const steps = [
    { left: 720, cands: "ABCDEF", zh: "开局，什么都不知道。", en: "Start. Nothing known." },
    { left: 480, cands: "ABCDEF", zh: "查验 Max：不是赤狐。", en: "Checked Max: not the Fox." },
    { left: 192, cands: "ABCDE", zh: "与 Ivy 密谈，得到一条真线索。", en: "Whispered with Ivy. One true clue." },
    { left: 141, cands: "ABCDE", zh: "查验 Leo：不是乌鸦。", en: "Checked Leo: not the Crow." },
    { left: 60, cands: "ABDE", zh: "Nora 的线索对上了。", en: "Nora's clue checks out." },
    { left: 18, cands: "ABD", zh: "查验 Max：是黑熊。", en: "Checked Max: the Bear." },
    { left: 4, cands: "AD", zh: "与 Leo 密谈，双方合作。", en: "Whispered with Leo. Both cooperated." },
    { left: 2, cands: "AD", zh: "还剩两种排法。", en: "Two arrangements left." },
    { left: 1, cands: "A", zh: "只剩一种排法。", en: "One arrangement left." },
  ];
  const pctOf = (left) => (1 - Math.log(left) / Math.log(TOTAL)) * 100;
  const moods = [
    [15, "初入迷局", "In the fog"],
    [45, "有了眉目", "A lead"],
    [85, "接近真相", "Closing in"],
    [100, "只差一步", "One step away"],
    [Infinity, "唯一答案", "One answer"],
  ];
  const moodOf = (pct) => moods.find((m) => pct < m[0]);
  const d1 = { v: "A", i: 3, open: { B: false, C: false } };
  let flashTimer = 0;

  function d1view(v) {
    const s = steps[d1.i];
    const pct = pctOf(s.left);
    const delta = d1.i ? pct - pctOf(steps[d1.i - 1].left) : 0;
    const deltaTxt = "+" + delta.toFixed(1) + "%";
    const head = '<div class="gh"><span><b>第 ' + (d1.i + 1) + " 轮</b>" + en("Round " + (d1.i + 1)) + "</span><span>轮到你" + en("Your turn") + "</span></div>";
    const candRow =
      '<div class="cands">' +
      "ABCDEF".split("")
        .map((r) => '<div class="cand' + (s.cands.includes(r) ? "" : " out") + '" title="' + roleZh[r] + '">' + emblem(r) + "</div>")
        .join("") +
      "</div>";
    const bar = '<div class="bar"><i style="transform:scaleX(' + (pct / 100).toFixed(3) + ')"></i></div>';
    if (v === "A") {
      const on = Math.round((pct / 100) * 12);
      return (
        head +
        '<div class="pa-top"><span class="pa-num">' + s.left + '</span><span class="pa-lab">种可能' + en("left of 720") + "</span>" +
        (delta ? '<span class="pa-delta">' + deltaTxt + "</span>" : "") +
        '</div><div class="segbar">' +
        Array.from({ length: 12 }, (_, k) => '<i class="' + (k < on ? "on" : "") + '"></i>').join("") +
        '</div><p class="cand-lab">无人认领的可能是' + en("Unclaimed could be") + "</p>" + candRow
      );
    }
    if (v === "B") {
      return (
        head + bar +
        '<button type="button" class="tapline" data-tap="B" aria-expanded="' + d1.open.B + '"><span class="main">剩 ' + s.left + " 种可能" + en(s.left + " left") + "</span>" +
        '<span class="side">' + (delta ? '<span class="flash">' + deltaTxt + "</span> " : "") + '<span class="chev">▾</span></span></button>' +
        (d1.open.B
          ? '<div class="detail">已排除 ' + pct.toFixed(1) + "%" + en("ruled out") + " · 无人认领的可能是" + en("unclaimed could be") + candRow + "</div>"
          : "")
      );
    }
    const m = moodOf(pct);
    return (
      head + bar +
      '<button type="button" class="tapline" data-tap="C" aria-expanded="' + d1.open.C + '"><span><span class="mood">' + m[1] + '</span><span class="mood-en">' + m[2] + "</span></span>" +
      '<span class="side">' + (d1.open.C ? "剩 " + s.left + " 种" + en(s.left + " left") : '<span class="chev">▾</span>') + "</span></button>"
    );
  }
  const d1names = { A: "A 现状 Current", B: "B 简化 Simplified", C: "C 极简 Minimal" };
  const d1notes = {
    A: "A：四样信息同时在场。数字和百分比说的是同一件事，候选身份才是真正能用的线索。" + en("Four signals at once. Number and percent say the same thing."),
    B: "B：一条进度条加一个数。变化闪一下就走，候选身份收在点按之后。" + en("One bar, one number. The change flashes and leaves."),
    C: "C：只有进度条和一句心情。数字点一下才出现。最安静，但老手会想要数字。" + en("Bar plus a mood. Quietest; veterans may miss the number."),
    all: "三种并排，拖动进度看它们各自怎么变。" + en("All three, stacked."),
  };
  function d1render() {
    const s = steps[d1.i];
    const list = d1.v === "all" ? ["A", "B", "C"] : [d1.v];
    $("d1stage").innerHTML = list
      .map((v) => '<div class="mock">' + (list.length > 1 ? '<p class="mock-tag">' + d1names[v] + "</p>" : "") + d1view(v) + "</div>")
      .join("");
    $("d1event").innerHTML = s.zh + en(s.en);
    $("d1note").innerHTML = d1notes[d1.v];
    $("d1range").value = d1.i;
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => document.querySelectorAll("#d1stage .flash").forEach((f) => f.classList.add("gone")), 1600);
  }
  function d1go(i) {
    d1.i = Math.max(0, Math.min(steps.length - 1, i));
    d1render();
  }
  seg(
    $("d1seg"),
    [
      ["A", "A 现状", "Current"],
      ["B", "B 简化", "Simplified"],
      ["C", "C 极简", "Minimal"],
      ["all", "并排", "All"],
    ],
    d1.v,
    (v) => {
      d1.v = v;
      d1render();
    },
  );
  $("d1range").addEventListener("input", (e) => d1go(+e.target.value));
  $("d1prev").addEventListener("click", () => d1go(d1.i - 1));
  $("d1next").addEventListener("click", () => d1go(d1.i + 1));
  $("d1stage").addEventListener("click", (e) => {
    const b = e.target.closest("[data-tap]");
    if (!b) return;
    d1.open[b.dataset.tap] = !d1.open[b.dataset.tap];
    d1render();
  });

  // ---------- Demo 2: which card opens ----------
  const kinds = [
    ["成绩", "Score"],
    ["身份", "Role"],
    ["故事", "Story"],
  ];
  const scn2 = {
    won: {
      first: 0, why: ["你赢了，先看成绩。", "A win opens on the score."],
      score: ["5/5", "你破解了暗码。", "五个身份，全部说对。", "All five named."],
      role: ["F", "赤狐 · 骗术师", "我说的每句话都是真的，只是不全。", "Every word was true. Just not all of them."],
      story: ["到站铃"],
    },
    oneLeft: {
      first: 0, why: ["只差一个答案，成绩本身就是故事。", "One answer short: the score is the story."],
      score: ["4/5", "只差一步。", "答案只剩一种，别人先说了出来。", "One answer left. Someone said it first."],
      role: ["D", "白鹿 · 无辜的脸", "没有人怀疑过我。", "Nobody suspected me."],
      story: ["末班车"],
    },
    title: {
      first: 1, why: ["拿到特别头衔，先看身份卡。", "A special title opens on the role card."],
      score: ["3/5", "列车到站。", "你认出了三个身份。", "Three of five."],
      role: ["C", "乌鸦 · 从不回礼", "三次密谈，三个空信封，都是我寄的。", "Three whispers. Three empty envelopes. All mine."],
      story: ["礼尚往来"], special: true,
    },
    rare: {
      first: 2, why: ["罕见的一幕，先看故事。", "A rare scene opens on the story."],
      score: ["3/5", "列车到站。", "你认出了三个身份。", "Three of five."],
      role: ["E", "苍鹰 · 观察者", "我从上面看着整张桌子。", "I watched the whole table from above."],
      story: ["隔墙有耳"], rare: true,
    },
    loss: {
      first: 1, why: ["普通的一局，身份卡最值得看。", "An ordinary loss opens on the role."],
      score: ["2/5", "列车到站。", "你认出了两个身份。", "Two of five."],
      role: ["B", "黑熊 · 沉睡者", "我什么也没做，一直到最后。", "I did nothing, right to the end."],
      story: ["空信封"],
    },
  };
  const d2 = { v: "B", s: "won" };
  function d2render() {
    const s = scn2[d2.s];
    const first = d2.v === "A" ? 0 : s.first;
    const r = s.role[0];
    const st = story(s.story[0]);
    const kind = (k, extra) => '<div class="kind"><span>' + kinds[k][0] + " " + kinds[k][1].toUpperCase() + "</span><span>" + (extra || k + 1 + " / 3") + "</span></div>";
    const cards = [
      kind(0) + '<div class="big"><span>' + s.score[0].replace("/", "<small>/") + "</small></span></div>" +
        '<p class="title">' + s.score[1] + '</p><p class="cap">' + s.score[2] + en(s.score[3]) + "</p>",
      kind(1, s.special ? '<span class="rare">特别头衔 Title</span>' : "") + '<div class="art">' + animal(r, true) + "</div>" +
        '<p class="title">' + s.role[1] + '</p><p class="cap">' + s.role[2] + en(s.role[3]) + "</p>",
      kind(2, s.rare ? '<span class="rare">稀有 Rare</span>' : "") + '<div class="art">' + stamp(st.stamp) + "</div>" +
        '<p class="title">' + st.zh[0] + en(st.en[0]) + '</p><p class="cap">' + st.zh.slice(1).join("") + en(st.en.slice(1).join(" ")) + "</p>",
    ];
    const rail = $("d2rail");
    rail.innerHTML = cards
      .map((c, k) => '<article class="card' + (k === first ? " first" : "") + '" style="--tone:' + (k === 0 ? "var(--accent)" : tone(r)) + '">' + c + "</article>")
      .join("");
    $("d2opens").innerHTML =
      "打开于" + en("Opens on") + " <b>" + kinds[first][0] + " " + kinds[first][1] + "</b><span>" +
      (d2.v === "A" ? "永远从成绩开始。" + en("Always the score.") : s.why[0] + en(s.why[1])) + "</span>";
    $("d2dots").innerHTML = kinds.map(() => "<i></i>").join("");
    const target = rail.children[first];
    rail.scrollLeft = target.offsetLeft - (rail.clientWidth - target.clientWidth) / 2;
    d2dots();
    $("d2note").innerHTML =
      d2.v === "A"
        ? "A：可预期，但普通的一局会先看到一个不好看的分数。" + en("Predictable, but an ordinary loss leads with a weak number.")
        : "B：先给这一局最值得说的那张。顺序不变，圆点仍然告诉你另外两张在哪。" + en("Lead with the card worth telling. Order and dots stay put.");
  }
  function d2dots() {
    const rail = $("d2rail");
    const mid = rail.scrollLeft + rail.clientWidth / 2;
    let best = 0;
    [...rail.children].forEach((c, k) => {
      if (Math.abs(c.offsetLeft + c.clientWidth / 2 - mid) < Math.abs(rail.children[best].offsetLeft + rail.children[best].clientWidth / 2 - mid)) best = k;
    });
    [...$("d2dots").children].forEach((d, k) => d.classList.toggle("on", k === best));
  }
  $("d2rail").addEventListener("scroll", d2dots, { passive: true });
  seg($("d2seg"), [["A", "A 总是成绩", "Always score"], ["B", "B 按结果", "Fits the result"]], d2.v, (v) => {
    d2.v = v;
    d2render();
  });
  chips(
    $("d2scn"),
    [
      ["won", "赢了", "Won"],
      ["oneLeft", "只差一个", "One left"],
      ["title", "特别头衔", "Title"],
      ["rare", "罕见事件", "Rare event"],
      ["loss", "普通落败", "Loss"],
    ],
    d2.s,
    (s) => {
      d2.s = s;
      d2render();
    },
  );

  // ---------- Demo 3: the reveal ----------
  const seats = [
    { n: "你", r: "F", me: true },
    { n: "Max", r: "B" },
    { n: "Ivy", r: "C" },
    { n: "Leo", r: "D" },
    { n: "Nora", r: "E" },
    { n: "无人", r: "A", sixth: true },
  ];
  const myGuess = ["F", "B", "C", "A", "E", "D"]; // wrong about Leo and the unclaimed role
  const scn3 = {
    you: { h: "你破解了暗码。", he: "You cracked it.", s: "五个身份，全部说对。", se: "All five named.", n: "5", cap: "第一个说对" , capEn: "First to name all five" },
    other: { h: "Ivy 破解了暗码。", he: "Ivy cracked it.", s: "你还差两个身份。", se: "You were two short.", n: "3", cap: "认出三个", capEn: "Three named" },
    wrong: { h: "Ivy 随后破解了暗码。", he: "Then Ivy cracked it.", s: "你的破案错了两处。", se: "Your answer had two wrong.", n: "3", cap: "破案失败", capEn: "Wrong answer" },
  };
  const d3 = { v: "B", s: "you", timers: [], phase: "idle", t0: 0 };
  const row = $("d3row");
  function d3build() {
    row.innerHTML = seats
      .map((p, i) => {
        const wrong = myGuess[i] !== p.r;
        return (
          '<div class="rc' + (p.me ? " me" : "") + (p.sixth ? " sixth" : "") + '"><div class="rc-flip"><div class="rc-in"><div class="rc-back"></div><div class="rc-face">' +
          emblem(p.r, true) + '</div></div></div><span class="rc-name">' + p.n + '</span><span class="rc-guess' + (wrong ? " bad" : "") + '"><span class="g">' +
          '<span style="color:inherit;display:block;width:100%;height:100%">' + animal(myGuess[i]) + "</span></span>" + (wrong ? "错 ✕" : "对") + "</span></div>"
        );
      })
      .join("");
  }
  const cards3 = () => [...row.children];
  function d3clear() {
    d3.timers.forEach(clearTimeout);
    d3.timers = [];
  }
  const at = (ms, fn) => d3.timers.push(setTimeout(fn, ms));
  function d3texts() {
    const s = scn3[d3.s];
    $("d3pre").innerHTML = d3.s === "wrong" ? "你先破案：<b>错了两处</b>。Leo 不是信天翁，无人认领的也不是白鹿。" + en("You guessed first: two wrong.") : "";
    $("d3head").innerHTML = '<p class="h">' + s.h + en(s.he) + '</p><p class="s">' + s.s + en(s.se) + "</p>";
    $("d3score").innerHTML =
      '<div class="k"><span>成绩 SCORE</span><span>1 / 3</span></div><p class="n">' + s.n + "<small>/ 5 · " + s.cap + " " + s.capEn + '</small></p><div class="rv-mini">' +
      seats.map((p) => '<div><div class="m">' + emblem(p.r) + "</div>" + p.n + "</div>").join("") + "</div>";
  }
  function d3reset() {
    d3clear();
    root.classList.add("d3-still");
    row.className = "rv-row";
    row.style.transform = "";
    cards3().forEach((c) => {
      c.classList.remove("open");
      c.style.transform = "";
      c.style.zIndex = "";
    });
    $("d3head").classList.remove("show");
    $("d3score").classList.remove("show");
    $("d3pre").classList.remove("show");
    $("d3time").textContent = "";
    void row.offsetWidth;
    root.classList.remove("d3-still");
  }
  function d3done(skipped) {
    d3clear();
    d3.phase = "done";
    const cs = cards3();
    if (d3.v === "C") {
      row.classList.add("gather", "flow");
    } else {
      cs.forEach((c) => {
        c.classList.add("open");
        c.style.transform = "";
      });
    }
    if (d3.s === "wrong") {
      $("d3pre").classList.add("show");
      if (d3.v !== "C") row.classList.add("guesses");
    }
    $("d3head").classList.add("show");
    $("d3score").classList.add("show");
    $("d3time").innerHTML = skipped
      ? "已跳过" + en("Skipped")
      : "揭晓用时 " + Math.round(performance.now() - d3.t0) + " ms" + en("reveal time");
  }
  function d3gather() {
    const box = row.getBoundingClientRect();
    const fan = [-26, -13, 0, 13, 26];
    row.classList.add("gather");
    cards3().forEach((c, i) => {
      const b = c.getBoundingClientRect();
      const dx = box.left + box.width / 2 - (b.left + b.width / 2);
      c.style.zIndex = i === 5 ? 3 : 1;
      c.style.transform = "translateX(" + dx.toFixed(1) + "px) scale(1.25)" + (i < 5 ? " rotate(" + fan[i] + "deg)" : "");
      if (i === 5) c.classList.remove("open");
    });
  }
  function d3flow() {
    const dy = $("d3score").getBoundingClientRect().top - row.getBoundingClientRect().top;
    row.style.transform = "translateY(" + Math.max(0, dy).toFixed(0) + "px) scale(0.5)";
    row.classList.add("flow");
  }
  function d3reveal() {
    d3clear();
    d3.phase = "reveal";
    d3.t0 = performance.now();
    if (reduced()) return d3done(false);
    const cs = cards3();
    if (d3.v === "A") {
      cs.forEach((c) => c.classList.add("open"));
      at(200, () => $("d3head").classList.add("show"));
      at(400, () => $("d3score").classList.add("show"));
      at(700, () => d3done(false));
    } else if (d3.v === "B") {
      cs.slice(0, 5).forEach((c, i) => at(i * 150, () => c.classList.add("open")));
      at(900, () => cs[5].classList.add("open"));
      at(950, () => $("d3head").classList.add("show"));
      at(1000, () => $("d3score").classList.add("show"));
      at(1250, () => d3done(false));
    } else {
      cs.forEach((c) => c.classList.add("open"));
      row.classList.remove("guesses");
      at(420, d3gather);
      at(1050, d3flow);
      at(1100, () => $("d3head").classList.add("show"));
      at(1150, () => $("d3score").classList.add("show"));
      at(1450, () => d3done(false));
    }
  }
  function d3play() {
    d3reset();
    d3.phase = "idle";
    d3texts();
    if (d3.s === "wrong") {
      // The player's own wrong answer is held on its own before anything else moves.
      d3.phase = "hold";
      $("d3pre").classList.add("show");
      row.classList.add("guesses");
      at(1500, d3reveal);
    } else {
      at(250, d3reveal);
    }
  }
  function d3skip() {
    if (d3.phase === "hold") d3reveal();
    else if (d3.phase === "reveal") d3done(true);
    else if (d3.phase === "idle") d3reveal();
  }
  $("d3stage").addEventListener("click", d3skip);
  $("d3stage").addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      d3skip();
    }
  });
  $("d3replay").addEventListener("click", d3play);
  const d3notes = {
    A: "A：六张同时翻开，一句话，成绩卡。大约 700 毫秒。" + en("All six at once, one line, the card. About 700 ms."),
    B: "B：五张依次翻开，停一拍，再翻无人认领的第六张。大约 1250 毫秒。" + en("Five in turn, a beat, then the sixth. About 1250 ms."),
    C: "C：六张收成标志，落进成绩卡。大约 1450 毫秒。身份在成绩卡里继续可见。" + en("Six cards form the mark and settle into the score card. About 1450 ms."),
  };
  function d3set() {
    $("d3note").innerHTML = d3notes[d3.v] + (d3.s === "wrong" ? " 猜错的情形里，你的错处先单独停 1.5 秒，点一下可提前继续。" + en("Your wrong answer is held 1.5 s first; tap to move on.") : "");
    d3play();
  }
  seg($("d3seg"), [["A", "A 极简", "Minimal"], ["B", "B 逐张翻开", "One by one"], ["C", "C 收成标志", "Into the mark"]], d3.v, (v) => {
    d3.v = v;
    d3set();
  });
  chips($("d3scn"), [["you", "你赢了", "You won"], ["other", "别人赢了", "Someone else"], ["wrong", "你猜错，别人赢", "You guessed wrong"]], d3.s, (s) => {
    d3.s = s;
    d3set();
  });

  // ---------- Demo 4: the whisper ----------
  const outcomes = {
    CB: { zh: "他收下了你的线索。你收到一个空信封。", en: "He took your clue. You got an empty envelope.", you: 0, max: 1 },
    BB: { zh: "两个空信封，郑重地交换了。", en: "Two empty envelopes, solemnly exchanged.", you: 0, max: 0 },
    BC: { zh: "他递来一条真线索。你递回去的信封是空的。", en: "He handed over a real clue. Your envelope was empty.", you: 1, max: 0 },
    CC: { zh: "你们各得一条真线索。这种事偶尔也会发生。", en: "You each got a real clue. It does happen.", you: 1, max: 1 },
  };
  const order = ["CB", "BB", "BC", "CC"];
  const word = { C: ["合作", "Cooperate"], B: ["背叛", "Betray"] };
  const d4 = { v: "B", seen: new Set(), step: "ask", last: null, timer: 0 };
  function d4rules() {
    return (
      '<div class="rules"><h3>密谈' + en("Whisper") + "</h3><p>两个人交换线索。各自秘密选择合作或背叛，然后同时揭晓。" +
      en("Two players trade clues. Each secretly cooperates or betrays, then both are shown.") + "</p><ul>" +
      "<li><b>双方合作" + en("Both cooperate") + "</b>各得对方一条真线索。" + en("Each gets one true clue.") + "</li>" +
      "<li><b>你合作，对方背叛" + en("You cooperate, they betray") + "</b>对方得到你的线索，你什么也没得到。" + en("They get your clue. You get nothing.") + "</li>" +
      "<li><b>你背叛，对方合作" + en("You betray, they cooperate") + "</b>你得到对方的线索，对方什么也没得到。" + en("You get their clue. They get nothing.") + "</li>" +
      "<li><b>双方背叛" + en("Both betray") + "</b>谁也没得到。" + en("Nobody gets anything.") + "</li></ul></div>"
    );
  }
  function d4render() {
    clearTimeout(d4.timer);
    const stage = $("d4stage");
    if (d4.v === "A") {
      stage.innerHTML = d4rules();
      $("d4note").innerHTML = "A：准确，四行就讲完。读完知道规则，但不知道被骗是什么感觉。" + en("Accurate and short. You learn the rule, not the sting.");
      return;
    }
    $("d4note").innerHTML = "B：第一次 Max 一定背叛，所以新手先学到的是这游戏会骗人。四种结局都能试到。" + en("Max betrays first, so the first lesson is that people lie here. All four outcomes are reachable.");
    const seen = '<div class="wh-seen">' + order.map((k) => '<i class="' + (d4.seen.has(k) ? "on" : "") + '"></i>').join("") + "已见 " + d4.seen.size + " / 4 种结局" + en("outcomes seen") + "</div>";
    const who = '<div class="wh-who"><div class="wh-av">M</div><div><b>Max</b><small>请求密谈' + en("asks to whisper") + "</small></div></div>";
    let body = "";
    if (d4.step === "ask") {
      body =
        '<p class="wh-say">换条线索吗。我先说，我是讲信用的。' + en("Trade a clue? I'll have you know I'm reliable.") + "</p>" +
        '<div class="wh-body"><div class="wh-actions"><button type="button" class="btn primary" data-pick="C">合作' + en("Cooperate") + '</button><button type="button" class="btn" data-pick="B">背叛' + en("Betray") + "</button></div></div>";
    } else if (d4.step === "wait") {
      body =
        '<p class="wh-say">换条线索吗。我先说，我是讲信用的。' + en("Trade a clue? I'll have you know I'm reliable.") + "</p>" +
        '<div class="wh-body"><button type="button" class="wh-wait" data-skip><span class="pulse">信封在桌上交换。</span>' + en("Envelopes cross the table. Tap to skip.") + "</button></div>";
    } else {
      const k = d4.last;
      const o = outcomes[k];
      const env = (label, c, got) =>
        '<div class="env' + (c === "B" ? " betray" : "") + '">' + label + "<b>" + word[c][0] + en(word[c][1]) + '</b><span class="got">线索 +' + got + en("clues") + "</span></div>";
      const other = k[0] === "C" ? "B" : "C";
      const all = d4.seen.size === 4;
      body =
        '<div class="wh-body"><div class="wh-pair">' + env("你 You", k[0], o.you) + env("Max", k[1], o.max) + "</div>" +
        '<p class="wh-line">' + o.zh + en(o.en) + "</p>" +
        '<div class="wh-actions">' +
        (all
          ? '<p class="full" style="color:var(--soft);font-size:13px">四种结局都见过了。' + en("That is all four.") + '</p><button type="button" class="btn full" data-reset>从头再来' + en("Start over") + "</button>"
          : '<button type="button" class="btn primary" data-pick="' + other + '">这次试试' + word[other][0] + en("Try " + word[other][1].toLowerCase()) + '</button><button type="button" class="btn" data-pick="' + k[0] + '">再' + word[k[0]][0] + "一次" + en(word[k[0]][1] + " again") + "</button>") +
        "</div></div>";
    }
    stage.innerHTML = '<div class="wh">' + (d4.step === "result" ? "" : who) + body + seen + "</div>";
  }
  function d4pick(c) {
    // Max betrays until both of those outcomes have been seen, then cooperates.
    const max = !d4.seen.has(c + "B") ? "B" : !d4.seen.has(c + "C") ? "C" : d4.seen.size % 2 ? "B" : "C";
    d4.last = c + max;
    d4.step = "wait";
    d4render();
    d4.timer = setTimeout(d4show, reduced() ? 300 : 1100);
  }
  function d4show() {
    clearTimeout(d4.timer);
    d4.seen.add(d4.last);
    d4.step = "result";
    d4render();
  }
  $("d4stage").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.pick) d4pick(b.dataset.pick);
    else if ("skip" in b.dataset) d4show();
    else if ("reset" in b.dataset) {
      d4.seen.clear();
      d4.step = "ask";
      d4render();
    }
  });
  seg($("d4seg"), [["A", "A 文字说明", "Plain text"], ["B", "B 玩一遍", "Played"]], d4.v, (v) => {
    d4.v = v;
    d4render();
  });

  // ---------- Page ----------
  const demos = [
    ["demo1", "进度", "Progress", d1render],
    ["demo2", "首卡", "First card", d2render],
    ["demo3", "揭晓", "Reveal", d3set],
    ["demo4", "密谈", "Whisper", d4render],
  ];
  $("picker").innerHTML = demos.map((d, i) => '<button type="button" role="tab" data-d="' + d[0] + '"><span><b>' + (i + 1) + " " + d[1] + "</b><small>" + d[2] + "</small></span></button>").join("");
  function show(id) {
    const d = demos.find((x) => x[0] === id) || demos[0];
    d3clear();
    clearTimeout(d4.timer);
    demos.forEach((x) => ($(x[0]).hidden = x !== d));
    $("picker").querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.d === d[0])));
    history.replaceState(null, "", "#" + d[0]);
    d[3]();
  }
  $("picker").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) show(b.dataset.d);
  });
  $("themeToggle").addEventListener("click", () => {
    const light = root.dataset.theme !== "light";
    if (light) root.dataset.theme = "light";
    else delete root.dataset.theme;
    $("themeToggle").innerHTML = light ? "深色" + en("Dark") : "浅色" + en("Light");
  });
  $("rmToggle").addEventListener("click", () => {
    const on = root.classList.toggle("rm");
    $("rmToggle").setAttribute("aria-pressed", String(on));
  });
  d3build();
  show(location.hash.slice(1));
})();
