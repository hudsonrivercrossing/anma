import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
const analyze = runInNewContext(
  readFileSync("replay.js", "utf8") + ";analyzeReplay",
  { location: { search: "" }, URLSearchParams },
);
test("replay splits positive information, zero-yield actions and mask reversals", () => {
  const a = analyze(
    [
      [1, "查验", 144, 24],
      [2, "面具", 24, 48],
      [2, "密谈", 48, 12],
      [3, "密谈", 12, 12],
    ],
    [
      "R3　你合作，对方背叛。收到 无。送出 无",
      "R3　P1 与 P5 密谈",
      "R2　你合作，对方合作。收到 P2 是 D（R1）【新】、P3 ≠ E（R1）【已知】。送出 无",
      "R2　P2 与 P1 密谈",
      "R1　查验　P3 是 E",
    ],
    120,
    0,
  );
  assert.equal(a.peak.from, 120);
  assert.equal(a.drop.index, 1);
  assert.equal(a.loss, 1);
  assert.equal(a.total, Math.log2(5) + 2);
  assert.equal(a.sources[1].count, 2);
  assert.equal(a.events[2].detail.who, 1);
  assert.equal(a.events[3].detail.who, 4);
  assert.equal(a.stats.fresh, 1);
  assert.equal(a.stats.repeats, 1);
  assert.equal(a.stats.hits, 1);
});
test("two intercepted clues in one round retain order", () => {
  const a = analyze(
    [
      [2, "截获", 120, 24],
      [2, "截获", 24, 6],
    ],
    ["R2　截获　P3 是 A", "R2　截获　P5 是 E"],
    120,
    0,
  );
  assert.equal(a.events[0].detail, "P5 是 E");
  assert.equal(a.events[1].detail, "P3 是 A");
  assert.equal(a.stats.leaks, 2);
});
test("journal-only saves and no-gain traces don't invent a highlight", () => {
  assert.equal(analyze(null, [], 120, 0).events.length, 0);
  const a = analyze([[1, "密谈", 24, 24]], [], 24, 0);
  assert.equal(a.total, 0);
  assert.equal(a.peak, null);
  assert.equal(a.events[0].progress, 0);
});
