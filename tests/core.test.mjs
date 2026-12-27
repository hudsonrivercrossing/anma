import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { instance } from "../server/generated.mjs";
const src = readFileSync("engine/core.js", "utf8");
test("v0.8 deterministic strategy regression", () => {
  const baseline = [
    [26, 22, 15, 18, 19],
    [25, 26, 18, 18, 13],
    [35, 15, 17, 22, 11],
    [34, 15, 23, 15, 13],
  ];
  for (let j = 0; j < 4; j++)
    assert.deepEqual(
      Array.from(
        runInNewContext(src + ";mode(" + j + ");sim(100,true,false).wins"),
      ),
      baseline[j],
    );
});
test("mask non-interference for four observers", () => {
  let g = instance();
  g.begin(5, 3);
  let before = g.snapshot();
  before.r = 2;
  before.countdown = 1;
  function result(value) {
    let x = instance();
    x.load(structuredClone(before));
    x.act(0, { step: 1, action: "draw" });
    x.act(0, { step: 2, action: "mask", value });
    return [0, 1, 2, 3, 4].map((j) => x.view(j));
  }
  const [a, ...obs] = result(false),
    [b, ...obs2] = result(true);
  assert.notEqual(a.identity, b.identity);
  assert.deepEqual(obs, obs2);
});
test("whisper stays private and immutable after restoring storage", () => {
  let g = instance();
  g.begin(5, 1);
  let a = g.snapshot();
  a.r = 2;
  g.load(a);
  g.act(0, { step: 1, action: "invite", value: 1 });
  const before = [1, 2, 3, 4].map((j) => g.view(j));
  g.act(0, { step: 2, action: "vote", value: true });
  let h = instance();
  h.load(structuredClone(g.snapshot()));
  assert.deepEqual(
    before,
    [1, 2, 3, 4].map((j) => h.view(j)),
  );
  assert.throws(() => h.act(0, { step: 2, action: "vote", value: false }));
  assert.throws(() => h.act(3, { step: 2, action: "vote", value: true }));
  h.act(1, { step: 2, action: "vote", value: false });
  assert.equal(h.view(0).mine.m[1], false);
  assert(!h.view(3).report);
  assert.throws(() => h.act(1, { step: 2, action: "vote", value: true }));
});
test("all modes and seat counts survive turn-by-turn rehydration", () => {
  for (let d = 0; d < 4; d++)
    for (let n = 1; n <= 5; n++) {
      let g = instance();
      g.begin(n, d);
      for (let q = 0; q < 250 && g.snapshot().w < 0; q++) {
        let s = structuredClone(g.snapshot());
        g = instance();
        g.load(s);
        let j = s.i;
        if (s.stage.kind === "whisper")
          j = [j, s.stage.j].find((a) => s.choices[a] === undefined);
        let { mine, phase, r, step } = g.view(j);
        assert(mine.k.includes(s.T));
        let move =
          phase.kind === "vote"
            ? ["vote", true]
            : phase.kind === "mask"
              ? ["mask", true]
              : phase.kind === "draw"
                ? [
                    "check",
                    [0, 1, 2, 3, 4].find(
                      (a) =>
                        mine.k.some((k) => k[a] === phase.x) &&
                        mine.k.some((k) => k[a] !== phase.x),
                    ),
                  ]
                : mine.k.length === 1 && r >= 3
                  ? ["solve", mine.k[0]]
                  : ["draw"];
        g.act(j, { step, action: move[0], value: move[1] });
      }
      assert(g.snapshot().w >= 0);
    }
});
