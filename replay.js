// Only a seat's end-of-game trace and its own journal enter this model.
// Events are ordered by resolution, including multiple leaks in a single round.
function analyzeReplay(trace, log, base, seat) {
  const groups = new Map();
  const stats = {
    checks: 0,
    hits: 0,
    talks: 0,
    shares: 0,
    mutual: 0,
    fresh: 0,
    repeats: 0,
    leaks: 0,
  };
  const key = (round, kind) => round + "/" + kind;
  const add = (round, kind, body) => {
    const k = key(round, kind);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(body);
  };
  let partner = null;
  for (const raw of [...log].reverse()) {
    const m = raw.match(/^R(\d+)　(.*)$/);
    if (!m) continue;
    const [, round, body] = m;
    const pair = body.match(/^P(\d) 与 P(\d) 密谈$/);
    if (pair && pair.slice(1).includes(String(seat + 1))) {
      partner = { round, who: +pair.slice(1).find((n) => +n !== seat + 1) - 1 };
    }
    if (body.startsWith("查验　")) {
      add(round, "查验", body.slice(3));
      stats.checks++;
      if (body.includes(" 是 ")) stats.hits++;
    } else if (body.startsWith("截获　")) {
      add(round, "截获", body.slice(3));
      stats.leaks++;
    } else if (/^你(合作|背叛)，对方/.test(body)) {
      add(round, "密谈", {
        body,
        who: partner?.round === round ? partner.who : null,
      });
      partner = null;
      stats.talks++;
      if (body.startsWith("你合作")) stats.shares++;
      if (body.startsWith("你合作，对方合作")) stats.mutual++;
      stats.fresh += (body.match(/【新】/g) || []).length;
      stats.repeats += (body.match(/【已知】/g) || []).length;
    } else if (body.includes("抽到面具牌")) add(round, "面具", body);
    else if (/^已盲换 |^保留 /.test(body))
      groups.set(key(round, "面具"), [body]);
  }
  const events = [],
    byKind = new Map();
  let total = 0,
    loss = 0,
    peak = null,
    drop = null;
  const pct = (n) => 100 * (1 - Math.log(n) / Math.log(base));
  for (const [round, kind, start, to] of trace || []) {
    // Older clients divided 720 by five instead of six for the initial hand.
    const from = events.length === 0 && start > base ? base : start;
    if (
      !Number.isInteger(from) ||
      !Number.isInteger(to) ||
      from < 1 ||
      to < 1 ||
      to > base ||
      from > base
    )
      continue;
    const gain = Math.log2(from / to);
    const detail = groups.get(key(round, kind))?.shift();
    const event = {
      index: events.length,
      round,
      kind,
      from,
      to,
      gain,
      detail,
      progress: pct(to),
      before: pct(from),
    };
    events.push(event);
    if (gain > 0 && (!peak || gain > peak.gain)) peak = event;
    if (gain < 0 && (!drop || gain < drop.gain)) drop = event;
    const group = byKind.get(kind) || { kind, count: 0, bits: 0 };
    group.count++;
    group.bits += Math.max(0, gain);
    byKind.set(kind, group);
    total += Math.max(0, gain);
    loss += Math.max(0, -gain);
  }
  return {
    events,
    stats,
    peak,
    drop,
    total,
    loss,
    sources: [...byKind.values()].sort((a, b) => b.bits - a.bits),
  };
}
const replayLabels = {
  查验: "Check",
  截获: "Intercept",
  面具: "Mask",
  密谈: "Whisper",
  破案失败: "Wrong guess",
};
let caseReview;
function replay() {
  if (!live && H > 1) return B("查看各席位记录", "review()");
  const seat = live ? v : 0,
    p = P[seat];
  return buildReplay(
    live ? p.trace : p.metrics?.trace,
    p.log,
    all.length / letters.length,
    seat,
  );
}
function buildReplay(trace, log, base, seat) {
  const model = (caseReview = analyzeReplay(trace, log, base, seat));
  const { events, stats, peak, drop, total, loss, sources } = model;
  const t = pairText;
  const raw =
    '<details class="caseLog"><summary>' +
    t("完整记录", "Full journal") +
    '</summary><div class="logs">' +
    journal(log) +
    "</div></details>";
  if (!events.length)
    return (
      '<section class="caseReview"><p>' +
      t("没有可绘制的行动记录。", "No recorded actions to plot.") +
      "</p>" +
      raw +
      "</section>"
    );
  const last = events.at(-1);
  model.selected = (peak || last).index;
  const pos = (j) => 10 + (300 * j) / events.length;
  const height = (p) => 119 - p * 1.08;
  const coords = [
    [pos(0), height(events[0].before)],
    ...events.map((e) => [pos(e.index + 1), height(e.progress)]),
  ];
  const path = coords.map(([x, y]) => x + "," + y).join(" ");
  const line = events
    .map((e) => {
      const [x, y] = coords[e.index + 1],
        [px, py] = coords[e.index];
      return (
        '<path d="M' +
        px +
        " " +
        py +
        "L" +
        x +
        " " +
        y +
        '" class="' +
        (e.gain < 0 ? "down" : "up") +
        '"/><circle cx="' +
        x +
        '" cy="' +
        y +
        '" r="' +
        (events.length > 24 ? 2 : 3.5) +
        '" class="' +
        (e.gain < 0 ? "down" : "up") +
        '"/>'
      );
    })
    .join("");
  const graph =
    '<div class="caseGraph"><svg aria-hidden="true" viewBox="0 0 320 130"><defs><linearGradient id="caseShade" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".21"/><stop offset="1" stop-color="currentColor" stop-opacity=".01"/></linearGradient></defs><path class="guideLines" d="M10 11H310 M10 65H310 M10 119H310"/><polygon points="' +
    path +
    ' 310,119 10,119" fill="url(#caseShade)"/>' +
    line +
    '<circle cx="10" cy="' +
    coords[0][1] +
    '" r="3" class="up"/><g id="caseMarker"><path d="M0 11V119"/><circle r="6"/></g></svg><input id="caseRange" type="range" min="0" max="' +
    (events.length - 1) +
    '" value="' +
    model.selected +
    '" aria-label="推理进度" oninput="selectReplayEvent(+this.value)" /></div>';
  const jump = (e, txt) =>
    '<button class="caseJump" onclick="selectReplayEvent(' +
    e.index +
    ',true)"><span>' +
    txt +
    "<small>" +
    eventName(e) +
    "</small></span><b>" +
    e.from +
    " → " +
    e.to +
    "　↗</b></button>";
  const breakdown = sources
    .filter((s) => s.bits > 0)
    .map((s) => {
      const ratio = (s.bits / total) * 100;
      return (
        '<div class="sourceLine"><span>' +
        kindName(s.kind) +
        '</span><span class="sourceTrack"><i style="width:' +
        ratio +
        '%"></i></span><strong>' +
        Math.round(ratio) +
        "%</strong><small>" +
        s.bits.toFixed(2) +
        " " +
        t("比特", "bits") +
        "</small></div>"
      );
    })
    .join("");
  const activity = [
    [t("查验命中", "Checks matched"), stats.hits + " / " + stats.checks],
    [t("选择合作", "Cooperated"), stats.shares + " / " + stats.talks],
    [t("双方合作", "Mutual exchanges"), stats.mutual],
    [t("截获身份", "Roles intercepted"), stats.leaks],
    [t("密谈新线索", "New whisper clues"), stats.fresh],
    [t("重复线索", "Repeated clues"), stats.repeats],
  ]
    .map(
      ([label, value]) =>
        "<div><small>" + label + "</small><strong>" + value + "</strong></div>",
    )
    .join("");
  const active = sources
    .filter((s) => s.kind === "查验" || s.kind === "密谈")
    .map((s) => kindName(s.kind) + " " + (s.bits / s.count).toFixed(2))
    .join("　");
  return (
    '<section class="caseReview"><div class="caseHead"><span>' +
    t("此时推理进度", "Progress at this point") +
    '</span><strong id="caseProgress">' +
    Number(last.progress.toFixed(1)) +
    "%</strong></div>" +
    graph +
    '<div class="caseAxis"><small>' +
    t("开局", "Start") +
    "</small><small>" +
    t("按事件顺序 · 拖动查看", "Drag to explore events") +
    "</small><small>" +
    t("最终 ", "Final ") +
    Number(last.progress.toFixed(1)) +
    "%" +
    "</small></div>" +
    '<div class="caseNav"><button id="casePrev" onclick="selectReplayEvent(caseReview.selected-1)" aria-label="上一步">‹</button><div id="caseTitle"></div><button id="caseNext" onclick="selectReplayEvent(caseReview.selected+1)" aria-label="下一步">›</button></div><div id="caseDetail" aria-live="polite"></div>' +
    (peak || drop
      ? "<h3>" +
        t("关键时刻", "Turning points") +
        "</h3>" +
        (peak ? jump(peak, t("最大信息增益", "Biggest gain")) : "") +
        (drop ? jump(drop, t("最大回退", "Biggest setback")) : "")
      : "") +
    '<details class="metrics"><summary>' +
    t("信息来源与比特", "Sources and bits") +
    '</summary><p id="caseBits"></p>' +
    (breakdown || t("没有新增信息", "No information gained")) +
    (loss
      ? '<p class="caseLoss">' +
        t("回退单独计算", "Separate losses") +
        "　−" +
        loss.toFixed(2) +
        " " +
        t("比特", "bits") +
        "</p>"
      : "") +
    (active
      ? '<p class="caseAvg">' +
        t("平均每次获得的比特", "Average bits per event") +
        "<br>" +
        active +
        "</p>"
      : "") +
    "<details><summary>" +
    t("怎么算？", "How is this measured?") +
    "</summary><p>" +
    t(
      "候选数减半，记作获得 1 比特。占比只统计正向变化，回退另列。密谈包含受邀。收益反映结果，不评判当时的选择。",
      "Halving the possibilities gives one bit. Shares use positive gains only. Losses are separate. Whispers include invitations. These figures measure outcomes, not decision quality.",
    ) +
    "</p></details></details>" +
    "<h3>" +
    t("我的行动", "My actions") +
    '</h3><div class="caseStats">' +
    activity +
    "</div>" +
    raw +
    "</section>"
  );
}
function kindName(kind) {
  return pairText(kind, replayLabels[kind] || "Event");
}
function eventName(e) {
  return (
    pairText("第 " + e.round + " 轮", "R" + e.round) + " · " + kindName(e.kind)
  );
}
function selectReplayEvent(index, focus = false) {
  const { events } = caseReview;
  const e = events[index];
  if (!e) return;
  caseReview.selected = index;
  $("caseProgress").textContent = Number(e.progress.toFixed(1)) + "%";
  $("caseRange").value = index;
  $("caseRange").setAttribute(
    "aria-valuetext",
    (en ? "Round " : "第 ") +
      e.round +
      (en ? " " : " 轮 ") +
      (en ? replayLabels[e.kind] : e.kind) +
      " " +
      e.from +
      " → " +
      e.to,
  );
  $("casePrev").disabled = index === 0;
  $("caseNext").disabled = index === events.length - 1;
  const marker = $("caseMarker");
  marker.setAttribute(
    "transform",
    "translate(" + (10 + (300 * (index + 1)) / events.length) + " 0)",
  );
  marker.querySelector("circle").setAttribute("cy", 119 - e.progress * 1.08);
  $("caseTitle").innerHTML = eventName(e);
  const signed = e.gain > 0 ? "+" : e.gain < 0 ? "−" : "";
  $("caseBits").innerHTML =
    pairText("所选事件 ", "Selected event ") +
    signed +
    Math.abs(e.gain).toFixed(2) +
    pairText(" 比特", " bits");
  const body = e.detail?.body || e.detail;
  let text = body
    ? intel(body, true).replace(
        /（R[0-9]+）【(?:新|已知)】/g,
        '<span style="white-space:nowrap">$&</span>',
      )
    : "";
  if (e.kind === "密谈" && e.detail?.who != null)
    text = tag(e.detail.who) + " · " + text;
  if (e.gain > 0)
    text +=
      (text ? "<br>" : "") +
      pairText(
        "排除了 " + (e.from - e.to) + " 种可能。",
        "Ruled out " + (e.from - e.to) + " possibilities.",
      );
  if (e.kind === "破案失败")
    text = pairText("排除了提交的排列。", "The submitted order was ruled out.");
  if (e.kind === "面具" && e.gain < 0)
    text +=
      "<br>" +
      pairText(
        "旧线索可能失效，候选范围扩大。",
        "Earlier clues may be stale. More possibilities are open.",
      );
  $("caseDetail").innerHTML =
    '<div class="caseChange"><strong>' +
    e.from +
    " → " +
    e.to +
    " " +
    pairText("种", "possibilities") +
    '</strong></div><div class="caseClue">' +
    text +
    "</div>";
  if (focus) $("caseRange").focus({ preventScroll: true });
  if (focus) marker.closest(".caseGraph").scrollIntoView?.({ block: "center" });
}
function activateReplay() {
  const slider = $("caseRange");
  if (!slider) return;
  selectReplayEvent(caseReview.selected);
  // Align the transparent native slider with the first and last event markers.
  const n = caseReview.events.length;
  slider.style.left = (10 + 300 / n) / 3.2 + "%";
  slider.style.width = (300 - 300 / n) / 3.2 + "%";
  if (n === 1) slider.disabled = true;
}

// A local walkthrough with no room, saved hand or leaderboard writes.
function sampleReplay() {
  H = 1;
  $("home").hidden = true;
  $("board").hidden = false;
  $("badge").textContent = "ANMA";
  $("historyBtn").textContent = en ? "Home" : "首页";
  $("historyBtn").onclick = () => location.assign(location.pathname);
  $("gear").textContent = en ? "中" : "EN";
  $("gear").setAttribute("aria-label", en ? "中文" : "English");
  $("gear").onclick = () => {
    switchLang();
    sampleReplay();
  };
  const trace = [
    [1, "查验", 120, 96],
    [2, "密谈", 96, 24],
    [3, "查验", 24, 6],
    [3, "面具", 6, 12],
    [3, "截获", 12, 4],
    [4, "查验", 4, 2],
    [5, "密谈", 2, 2],
    [6, "查验", 2, 1],
  ];
  const log = [
    "R6　查验　P2 ≠ D",
    "R5　你合作，对方背叛。收到 无。送出 P5 ≠ F（R4）",
    "R5　P1 与 P3 密谈",
    "R4　查验　P5 ≠ F",
    "R3　截获　P4 是 A",
    "R3　P4 与 P5 密谈",
    "R3　P2 抽到面具牌 · 选择保密",
    "R3　查验　P3 是 E",
    "R2　你合作，对方合作。收到 P2 是 D（R1）【新】。送出 P2 ≠ B（R1）",
    "R2　P1 与 P4 密谈",
    "R1　查验　P2 ≠ B",
  ];
  if (new URLSearchParams(location.search).get("replay") === "cards") {
    mode(3);
    v = 0;
    r = 6;
    w = 0;
    T = "FCEAB";
    P = [1, 4, 8, 12, 24].map((count, j) => ({
      k: all.filter((s) => s[j] === T[j]).slice(0, count),
      metrics: { ...newCounters(), trace: j ? [] : trace },
      log: j ? [] : log,
    }));
    P[0].k = [T];
    $("badge").textContent = en ? "Sample game" : "示例对局";
    showResults(rankMatch(P, w, H, 120), [], 642000);
    // The sample uses the header button as its way home.
    $("board").classList.remove("ended");
    document.querySelector(".dock .row").innerHTML = B(
      pairText("返回首页", "Home"),
      "location.assign(location.pathname)",
      "gold",
    );
    return;
  }
  $("board").innerHTML =
    '<div class="bar"><h2>' +
    pairText("我的复盘", "My replay") +
    "</h2><small>" +
    pairText("示例对局", "Sample game") +
    "</small></div>" +
    buildReplay(trace, log, 120, 0);
  activateReplay();
}
if (
  ["1", "cards"].includes(new URLSearchParams(location.search).get("replay")) &&
  !roomId &&
  !studio &&
  !demoChoice &&
  !$("pop").open
)
  sampleReplay();
if (
  new URLSearchParams(location.search).get("verdict") === "1" &&
  !roomId &&
  !studio &&
  !demoChoice &&
  !$("pop").open
)
  previewVerdict();
