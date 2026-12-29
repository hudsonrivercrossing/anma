import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { instance } from "../server/generated.mjs";
const src =
  readFileSync("engine/results.js", "utf8") +
  "\n" +
  readFileSync("engine/core.js", "utf8");
test("deterministic strategy regression with independent leaks", () => {
  const baseline = [
    [19, 22, 17, 21, 21],
    [29, 25, 18, 16, 12],
    [33, 13, 23, 15, 16],
  ];
  for (const j of [0, 1, 3])
    assert.deepEqual(
      Array.from(runInNewContext(src + ";mode(" + j + ");sim(100).wins")),
      baseline[Math.min(j, 2)],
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
        // Bots hold for a beat after a human acts. The room resumes them.
        if (s.stage.kind === "bots") {
          g.resume();
          continue;
        }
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
test("two independent recipients and no public identity hints", () => {
  const counts = runInNewContext(
    src +
      `;mode(0);let both=0;for(let q=0;q<12000;q++){init();trade(1,false,false);let n=P.map(p=>p.metrics.leaks);if(n[0]||n[1]||n.reduce((a,b)=>a+b)!==2)throw Error();if(n.includes(2))both++}both`,
  );
  assert(Math.abs(counts / 12000 - 1 / 3) < 0.02);
  console.log("same recipient", counts);
});
test("everyone scores: bot win, ties, assist, room idempotency", () => {
  runInNewContext(
    src +
      `;mode(1);init();P.forEach((p,j)=>p.k.length=[1,2,2,10,4][j])
 P[0].k.length=2; const tied=rankMatch(P,4,4,120).filter(a=>a.rank===2); if(tied.length!==3||tied.some(a=>a.points!==2))throw Error("ties share places two to four");P[0].k.length=1
 let room={match:1},rows=rankMatch(P,4,4,120);credit(room,rows);credit(room,rows)
 if(room.leaders.length!==5||room.leaders.some(p=>p.games!==1))throw Error("all five are credited once")
 if(room.leaders[4].wins!==1||room.leaders[4].points!==7)throw Error("the winning bot scores five plus two")
 if(room.leaders[0].points!==3||room.leaders[1].points!==1.5||room.leaders[3].points!==0||room.leaders[0].wins)throw Error("places")
 room.match++;credit(room,rankMatch(P,0,4,120))
 if(room.leaders[0].wins!==1||room.leaders[0].points!==10)throw Error("human win")
 P[0].metrics.turns=3;P[0].metrics.auto=2
 room.match++;credit(room,rankMatch(P,0,4,120));if(room.leaders[0].wins!==1||room.leaders[0].points!==10)throw Error("assisted play scores nothing")
 `,
  );
});

test("timeouts and bot takeover finish every mode and final data only appears at settlement", () => {
  for (let d = 0; d < 4; d++)
    for (let n = 1; n <= 5; n++) {
      const g = instance(),
        room = { match: 1 };
      g.begin(n, d);
      for (let t = 0; t < 250 && g.snapshot().w < 0; t++) {
        const s = g.snapshot();
        assert(!g.view(0).mine.trace);
        if (s.stage.kind === "bots") {
          g.resume();
          continue;
        }
        const j =
          s.stage.kind === "whisper"
            ? [s.i, s.stage.j].find((j) => s.choices[j] === undefined)
            : s.i;
        g.auto(j);
      }
      assert(g.snapshot().w >= 0);
      g.finalize(room);
      assert.equal(room.results.length, 5);
      assert(room.results.every((x) => x.title && x.line));
    }
});

test("a miss prevents only solving next round", () => {
  for (let d = 0; d < 4; d++) {
    const g = instance();
    g.begin(5, d);
    const s = g.snapshot();
    s.r = 3;
    g.load(s);
    const wrong = s.P[0].k.find((k) => k !== s.T);
    const other = instance();
    other.load(structuredClone(s));
    other.act(0, {
      action: "solve",
      step: s.step,
      value: s.P[0].k.find((k) => k !== s.T && k !== wrong),
    });
    g.act(0, { action: "solve", step: s.step, value: wrong });
    const locked = g.snapshot();
    locked.r++;
    locked.i = 0;
    assert.equal(locked.P[0].lock, 4);
    function attempt(i, action, value) {
      const x = instance();
      x.load(structuredClone({ ...locked, i }));
      x.act(i, { action, value, step: locked.step });
      return x.snapshot().stage.kind;
    }
    assert.throws(() => attempt(0, "solve", locked.T));
    assert.equal(attempt(0, "invite", 1), "whisper");
    assert.equal(attempt(1, "invite", 0), "whisper");
    locked.countdown = 1;
    assert.equal(attempt(0, "draw"), d === 3 ? "mask" : "draw");
    for (const z of [1, 2, 3, 4]) {
      assert.deepEqual(g.view(z), other.view(z));
      assert.equal(g.view(z).answer, undefined);
    }
    locked.r++;
    assert.equal(attempt(0, "solve", locked.T), "end");
  }
});
test("progress starts at the conditional count for every deck", () => {
  for (const n of [0, 1, 3]) {
    const actual = runInNewContext(
      src +
        `;mode(${n});init();[P[0].metrics.initial,P[0].k.length,rankMatch(P,0,1,P[0].metrics.initial)[0].progress]`,
    );
    const expected = [24, 120, null, 120][n];
    assert.deepEqual(Array.from(actual), [expected, expected, 0]);
  }
});

test("bots wait for the room after a human acts, then play on", () => {
  const g = instance();
  g.begin(2, 3);
  const first = g.snapshot();
  // Seat 0 checks. Seat 1 is human, so play passes straight on.
  g.act(0, { step: first.step, action: "draw" });
  let s = g.snapshot();
  if (s.stage.kind === "mask")
    g.act(0, { step: s.step, action: "mask", value: false });
  else {
    const view = g.view(0);
    const target = [0, 1, 2, 3, 4].find(
      (a) =>
        view.mine.k.some((k) => k[a] === view.phase.x) &&
        view.mine.k.some((k) => k[a] !== view.phase.x),
    );
    g.act(0, { step: s.step, action: "check", value: target });
  }
  s = g.snapshot();
  assert.equal(s.stage.kind, "turn");
  assert.equal(s.i, 1);
  // Seat 1 acts. A bot is next, so the game holds and nobody may act.
  g.act(1, { step: s.step, action: "draw" });
  s = g.snapshot();
  if (s.stage.kind === "mask")
    g.act(1, { step: s.step, action: "mask", value: false });
  else {
    const view = g.view(1);
    const target = [0, 1, 2, 3, 4].find(
      (a) =>
        view.mine.k.some((k) => k[a] === view.phase.x) &&
        view.mine.k.some((k) => k[a] !== view.phase.x),
    );
    g.act(1, { step: s.step, action: "check", value: target });
  }
  s = g.snapshot();
  assert.equal(s.stage.kind, "bots");
  assert.equal(g.view(0).phase.kind, "wait");
  assert.throws(() => g.act(0, { step: s.step, action: "draw" }));
  const held = s.step;
  g.resume();
  s = g.snapshot();
  assert(s.step > held);
  assert(["turn", "whisper", "end"].includes(s.stage.kind));
  assert.throws(() => g.resume());
});
