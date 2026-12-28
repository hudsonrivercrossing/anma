import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
const { storyOptions, scenesByEvent } = runInNewContext(
  readFileSync("stories.js", "utf8") + ";({storyOptions,scenesByEvent})",
);
test("stories reflect personal events without exposing the journal or stats", () => {
  const choices = storyOptions([
    "R2　你合作，对方背叛。收到 无。送出 P3 ≠ D",
    "R3　截获　P4 是 E",
    "R5　P1 破案失败",
    "private-nickname",
  ]);
  assert.equal(choices.length, 2);
  assert.equal(choices[0][1][0], "隔墙有耳");
  assert.equal(choices[1][2][0], "Air Mail");
  assert.equal(storyOptions([]).length, 1);
  for (const [, zh, en] of scenesByEvent)
    for (const lines of [zh, en]) {
      assert.equal(lines.length, 4);
      assert.doesNotMatch(
        lines.join(" "),
        /\d|private-nickname|#|%|胜利|失败|排名|输家|赢家|\b(winner|won|lost|loser)\b/i,
      );
    }
});
