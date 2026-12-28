// One contextual hint at a time. Only mechanism IDs are stored, never clues.
const tips = {
  start: [
    "先认出五人的身份就赢。暗牌不用猜。",
    "Identify all five first. Leave out the hidden card.",
  ],
  check: [
    "选一人查验。结果只有你能看见。",
    "Pick someone to check. Only you see the result.",
  ],
  exclude: [
    "没命中也有用。× 排除了一种身份。",
    "A miss helps too. × rules out a role.",
  ],
  auto: [
    "亮起的格子是从新线索推出来的。",
    "Highlighted cells follow from your new clues.",
  ],
  whisper: [
    "主动密谈最多能收到两条线索。",
    "Start a whisper to receive up to two clues.",
  ],
  invite: [
    "双方都选好才揭晓。提交后不能更改。",
    "Both choices stay secret until locked in.",
  ],
  leak: [
    "两人都背叛，各自的身份会分别泄露。",
    "Two betrayals leak each role independently.",
  ],
  intercept: [
    "有人互相背叛，你截获了一条身份线索。",
    "Two agents betrayed each other. You intercepted a role.",
  ],
  mask: [
    "抽到面具的人可能换了身份。◷ 是旧线索。",
    "The holder may have swapped. ◷ marks old clues.",
  ],
  solve: [
    "猜错后，下一轮只能查验或密谈。",
    "Guess wrong and you can’t solve next round.",
  ],
  certain: [
    "只剩一种可能。轮到你时记得破案。",
    "One possibility left. Solve when eligible.",
  ],
};
function tipSettings() {
  return (
    '<div class="feedback"><label>' +
    pairText("新手提示", "Beginner hints") +
    '<input id="hintToggle" type="checkbox" role="switch" onchange="toggleTips(this.checked)" ' +
    (read("tips") !== "off" ? "checked" : "") +
    "></label></div>" +
    B(pairText("重置新手提示", "Reset hints"), "resetTips(this)", "resetTips")
  );
}
function toggleTips(enabled) {
  write("tips", enabled ? "on" : "off");
  if (!enabled) $("coach")?.remove();
}
function resetTips(btn) {
  write("learned", "");
  toggleTips(true);
  $("hintToggle").checked = true;
  btn.innerHTML = pairText("提示已重置", "Hints reset");
}
function teachTurn(p, stage) {
  if (previewStyle || (!live && H !== 1) || read("tips") === "off" || w >= 0)
    return;
  const dock = $("dock");
  const log = dock.dataset.lessonLog || "";
  const turn = stage === "turn";
  const options = [
    [dock.querySelector(".incoming"), "invite"],
    [p.k.length === 1 && aux && turn && r >= 3 && p.lock !== r, "certain"],
    [log.includes("截获　"), "intercept"],
    [log.includes("你的身份已泄露"), "leak"],
    [dock.querySelector(".flipMask") || log.includes("抽到面具牌"), "mask"],
    [dock.querySelector(".drawn"), "check"],
    [/查验　P[1-5] ≠/.test(log), "exclude"],
    [aux && $("matrix").querySelector(".deduced:not(.fresh)"), "auto"],
    [turn && r >= 2 && targets().length, "whisper"],
    [turn && r >= 3 && p.lock !== r, "solve"],
    [r === 1, "start"],
  ];
  delete dock.dataset.lessonLog;
  const seen = new Set((read("learned") || "").split(",").filter(Boolean));
  const key = options.find(([ok, id]) => ok && !seen.has(id))?.[1];
  if (!key) return;
  const hint = document.createElement("div");
  hint.id = "coach";
  hint.innerHTML = pairText(...tips[key]);
  dock.prepend(hint);
  function mark() {
    if (!hint.isConnected) return;
    if (document.hidden || $("pop").open) {
      setTimeout(mark, 500);
      return;
    }
    seen.add(key);
    write("learned", [...seen].join(","));
    setTimeout(() => hint.remove(), 5500);
  }
  mark();
}
