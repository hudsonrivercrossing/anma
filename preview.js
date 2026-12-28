// Isolated fixture. No room, session writes or calls to the turn engine.
function replayBoard(style) {
  previewStyle = style;
  mode(3);
  H = 1;
  init();
  v = i = 0;
  r = 4;
  T = "BCDEF";
  mask = { a: 3, r: 2 };
  const p = P[0];
  p.k = all.filter((s) => s[0] === "B" && s[4] !== "E");
  p.f = [
    [0, "B", true],
    [4, "E", false, 1],
  ];
  p.history = [[3, "C", false, 1]];
  p.log = [
    "R3　你合作，对方合作。收到 P5 ≠ B（R2）【已知】、P5 ≠ E（R1）【新】。送出 P4 ≠ C（R1 · 面具前）",
    "R3　P1 与 P2 密谈",
    "R2　P4 抽到面具牌 · 选择保密",
  ];
  previousHands.set("practice/0", { entry: "", count: 120 });
  lastEvidence.clear();
  screen(
    pairText("演示 · 切换揭晓方式", "Preview · Compare reveals") +
      row(
        B(
          "A · " + pairText("简洁", "Quiet"),
          "replayBoard('a')",
          style === "a" ? "gold" : "",
        ) +
          B(
            "B · " + pairText("翻牌", "Flip"),
            "replayBoard('b')",
            style === "b" ? "gold" : "",
          ) +
          B(pairText("重播", "Replay"), "replayBoard(previewStyle)"),
      ),
  );
}
const demoChoice = new URLSearchParams(location.search).get("demo");
if (!roomId && ["a", "b"].includes(demoChoice)) {
  enter();
  replayBoard(demoChoice);
}
