// Verdict feedback lives outside the board. A single server update may contain
// both the player's miss and a bot's winning move.
let missedRoles = "",
  verdictDue = 0,
  verdictRemaining = 0;
function armVerdict(ms) {
  clearTimeout(verdictTimer);
  verdictRemaining = ms;
  if (document.hidden) return;
  verdictDue = performance.now() + ms;
  verdictTimer = setTimeout(nextVerdict, ms);
}
document.addEventListener("visibilitychange", () => {
  if (!verdictActive || verdictHeld) return;
  if (document.hidden) {
    clearTimeout(verdictTimer);
    verdictRemaining = Math.max(1000, verdictDue - performance.now());
  } else armVerdict(verdictRemaining);
});
let verdictTimer,
  // The final reveal waits for a tap instead of a timer.
  verdictHeld = false,
  verdictQueue = [],
  verdictActive = null,
  missedAtEnd = false;
function clearVerdict() {
  clearTimeout(verdictTimer);
  missedRoles = "";
  verdictQueue = [];
  verdictActive = null;
  missedAtEnd = false;
  $("verdict")?.remove();
  document.body.classList.remove("caseClosing");
}
function missVerdict(guess = "") {
  clearVerdict();
  missedRoles = guess;
  verdictQueue.push("miss");
  nextVerdict();
}
function endVerdict(winner, me) {
  if (document.body.classList.contains("caseClosing")) return;
  if ($("pop").open) closePop();
  missedAtEnd = verdictActive === "miss";
  document.body.classList.add("caseClosing");
  if (winner === me) verdictQueue.push("success");
  verdictQueue.push("end");
  // Then the table's titles, read out one seat at a time.
  verdictQueue.push("titles");
  if (missedAtEnd) {
    // Replace the next-turn penalty immediately if there is no next turn.
    verdictQueue.unshift("miss");
  }
  nextVerdict();
}
function nextVerdict() {
  const repeatMiss = verdictActive === "miss" && verdictQueue[0] === "miss";
  clearTimeout(verdictTimer);
  verdictHeld = false;
  $("verdict")?.remove();
  const kind = (verdictActive = verdictQueue.shift());
  if (!kind) {
    document.body.classList.remove("caseClosing");
    return;
  }
  if (kind === "titles") {
    verdictHeld = true;
    if (typeof readTitles !== "function" || !readTitles()) nextVerdict();
    return;
  }
  const closing = document.body.classList.contains("caseClosing");
  const box = document.createElement("div");
  box.id = "verdict";
  box.dataset.kind = kind;
  const t = pairText;
  const me = live ? v : H === 1 ? 0 : -1;
  let title,
    caption,
    mark,
    suspense = false;
  if (kind === "miss") {
    mark = "×";
    title = t("破案失败", "Wrong guess");
    caption = closing
      ? t("你的答案与名单不符。", "Your answer didn’t match the list.")
      : t(
          "下轮不能破案，仍可查验或密谈。",
          "Next round you can check or whisper, but can’t solve.",
        );
  } else if (kind === "success") {
    mark = "✓";
    title = t("破案成功", "Case solved");
    caption = t("你猜对了全部身份。", "You matched every role.");
  } else {
    // With people at the table the winner is not named here: the awards
    // that follow end on it. Alone against bots there are no awards, so the
    // winner's role and everyone's are shown at once.
    suspense = !!live || H > 1;
    mark =
      suspense && w !== me
        ? // Drawn, not typed: the glyph differs from one phone's font to the next.
          '<svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 3 20 12 12 21 4 12Z"/></svg>'
        : animal((live?.game?.answer || T)?.[w], true) || "◇";
    title =
      w === me
        ? t("你破解了暗码", "You cracked the code")
        : suspense
          ? t("有人先猜中了", "Someone guessed it first")
          : tag(w) + t(" 先猜中了", " guessed it first");
    caption =
      w === me
        ? suspense
          ? t("别人还不知道。", "Nobody else knows yet.")
          : t("五个身份都对上了。", "All five roles matched.")
        : me < 0
          ? ""
          : t("不是你。", "It wasn’t you.");
  }
  box.innerHTML =
    '<div class="verdictFace" role="status" aria-live="assertive"><div class="verdictMark" aria-hidden="true">' +
    mark +
    "</div><div><strong>" +
    title +
    '</strong><div class="verdictText">' +
    caption +
    "</div></div></div>" +
    (closing
      ? B(
          verdictQueue.some((k) => k !== "titles")
            ? t("继续", "Continue")
            : t("查看结果", "See results"),
          "nextVerdict()",
        )
      : "");
  const answer = live?.game?.answer || T;
  const roles =
    kind === "miss"
      ? missedRoles
      : kind && answer && !/\?/.test(answer) && !suspense
        ? answer
        : null;
  if (roles) {
    const strip = document.createElement("div");
    strip.className = "verdictRoles";
    Array.from(roles).forEach((role, n) => {
      const card = document.createElement("i");
      // A wrong guess is shown as the letters that were submitted. A reveal
      // names who held each role.
      card.innerHTML =
        animal(role) +
        "<small>" +
        (kind === "miss" ? role : tag(n)) +
        "</small>";
      if (kind !== "miss") card.className = "revealed";
      card.style.setProperty("--n", n);
      strip.append(card);
    });
    box.querySelector(".verdictText").after(strip);
  }
  document.body.append(box);
  if (kind !== "end" && !repeatMiss) cue(kind === "miss" ? "miss" : "solve");
  // Roles are public from here on, so the winner's call may play.
  if (kind === "end" && w >= 0 && !suspense) roleCall(answer?.[w]);
  if (closing) box.querySelector("button").focus({ preventScroll: true });
  verdictHeld = closing && kind === "end";
  if (!verdictHeld)
    armVerdict(closing ? (kind === "miss" ? 1750 : 1500) : 2700);
}
function onlineVerdict(before, after) {
  const current = after.game,
    prev = before?.game;
  if (
    !current ||
    !prev ||
    before.match !== after.match ||
    before.code !== after.code
  ) {
    clearVerdict();
    return;
  }
  if (prev.w >= 0 || current.step === prev.step) return;
  const log = current.mine.log;
  const added = log.length - prev.mine.log.length;
  if (
    added > 0 &&
    log
      .slice(0, added)
      .some((x) => x.endsWith("　" + name(after.z) + " 破案失败"))
  )
    missVerdict(current.mine.bad?.at(-1));
  if (current.w >= 0) endVerdict(current.w, after.z);
}

// Preview the same transition components without entering or saving a game.
function previewVerdict() {
  T = "BDEFA";
  H = 1;
  $("home").hidden = true;
  $("board").hidden = false;
  $("badge").textContent = "ANMA";
  $("historyBtn").textContent = en ? "Home" : "首页";
  $("historyBtn").onclick = () => location.assign(location.pathname);
  $("gear").textContent = en ? "中" : "EN";
  $("gear").setAttribute("aria-label", en ? "中文" : "English");
  $("gear").onclick = () => {
    clearVerdict();
    switchLang();
    previewVerdict();
  };
  $("board").innerHTML =
    '<section class="verdictDemo"><h2>' +
    pairText("破案揭晓", "Solving a case") +
    "</h2><small>" +
    pairText("演示 · 不影响存档", "Preview · No saved game changes") +
    "</small>" +
    B(
      pairText("我猜错，电脑紧接着破案", "I miss, then a bot solves"),
      "tryVerdict(0)",
      "gold",
    ) +
    B(pairText("我率先破案", "I solve first"), "tryVerdict(1)") +
    B(
      pairText("我猜错，游戏继续", "I miss and play continues"),
      "tryVerdict(2)",
    ) +
    B(pairText("其他玩家率先破案", "Another player solves"), "tryVerdict(3)") +
    "</section>";
}
function tryVerdict(n) {
  clearVerdict();
  w = n === 1 ? 0 : n === 2 ? -1 : 2;
  if (n === 0 || n === 2) missVerdict("BAEFD");
  if (w >= 0) endVerdict(w, 0);
}
