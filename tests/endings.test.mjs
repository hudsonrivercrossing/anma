import { test, after } from "node:test";
import assert from "node:assert/strict";
import { setup } from "./ui-fixture.mjs";

const w = setup();
after(() => w.close());
const run = (code) => w.eval(code);
const log = [
  "R6　P1 破案失败",
  "R5　截获　P4 是 A",
  "R5　截获　P2 是 C",
  "R4　你背叛，对方合作。收到 P3 ≠ D（R1）【新】。送出 无",
  "R3　你背叛，对方合作。收到 无。送出 无",
  "R3　P3 破案失败",
  "R2　查验　P2 是 D",
  "R1　查验　P2 ≠ B",
];

test("a seat's own actions are counted from its private journal", () => {
  const d = run(`deeds(${JSON.stringify(log)}, 0)`);
  assert.deepEqual(
    { ...d },
    {
      talks: 2,
      fox: 2,
      victim: 0,
      mutual: 0,
      leaks: 2,
      checks: 2,
      hits: 1,
      misses: 1,
    },
  );
});

test("every player gets an ending and the winner keeps theirs", () => {
  const end = (me, d = {}) =>
    run(`ending(${JSON.stringify(me)}, ${JSON.stringify(d)})`)[1];
  assert.equal(end({ win: true, left: 1, rank: 1 }), "You cracked the code");
  assert.equal(end({ left: 1, rank: 2 }), "One move away");
  assert.equal(end({ left: 4, rank: 2 }, {}), "So close");
  // What a player did outranks where they placed.
  assert.equal(end({ left: 4, rank: 2 }, { leaks: 2 }), "Secrets found you");
  assert.equal(end({ left: 9, rank: 3 }, { leaks: 2 }), "Secrets found you");
  assert.equal(end({ left: 9, rank: 4 }, { fox: 2 }), "Nobody saw through you");
  assert.equal(end({ left: 30, rank: 5 }, {}), "The truth is out");
});

test("the score ticket names one thing the player did", () => {
  const line = (me, d) =>
    run(`highlight(${JSON.stringify(me)}, ${JSON.stringify(d)})`);
  const base = {
    talks: 0,
    fox: 0,
    victim: 0,
    mutual: 0,
    leaks: 0,
    checks: 0,
    hits: 0,
    misses: 0,
  };
  assert.match(line({ left: 1 }, base)[0], /列车已经到站/);
  assert.match(line({ left: 6 }, { ...base, fox: 2 })[1], /2 betrayals/);
  assert.match(line({ left: 6 }, { ...base, leaks: 1 })[1], /caught a role/);
  assert.match(
    line({ win: true, left: 1 }, { ...base, checks: 1, talks: 3 })[1],
    /^1 check, 3 whispers/,
  );
  assert.equal(line({ left: 40 }, base), null);
});

test("each role and title pair has a motto in both languages", () => {
  const titles =
    "赌神 神探 一步之遥 老狐狸 信任派 天选之人 外交家 双面间谍 神枪手 屡败屡战 绝不信任 老好人 千面人 虚晃一枪 独行侠 迷雾之中 情报员 调查员 观察者".split(
      " ",
    );
  const seen = new Set();
  for (const role of "ABCDEF")
    for (const title of titles) {
      const [zh, en] = run(`motto("${role}", "${title}")`);
      assert(zh.length <= 18, zh);
      assert(en.length <= 44, en);
      assert.doesNotMatch(en, /[一-龥]/);
      seen.add(zh);
    }
  // The six dramatic titles read differently for each role.
  for (const title of [
    "老狐狸",
    "独行侠",
    "信任派",
    "千面人",
    "神探",
    "一步之遥",
  ])
    assert.equal(
      new Set([..."ABCDEF"].map((x) => run(`motto("${x}", "${title}")`)[0]))
        .size,
      6,
    );
  assert(seen.size >= 45);
});

test("the story leads with the most dramatic thing that happened", () => {
  const pick = (seat, extra = {}) =>
    run(
      `storyOptions(personalLog(${JSON.stringify(log)}, ${seat}, ${JSON.stringify(extra)})).map((s) => s[1][0] + "·" + s[1][3])`,
    );
  assert.equal(pick(0, { offByOne: true })[0], "末班车·才发现写错了一个。");
  assert.equal(pick(0)[0], "抢答·才发现自己并不确定。");
  // Another seat's miss is not this player's story. Two leaks in one round are.
  assert.equal(pick(1)[0], "隔墙有耳·我却听见了两个身份。");
  assert.equal(pick(1, { oneLeft: true })[1], "到站铃·到站铃先响了。");
});

test("a player's own title is told in the brand voice in both languages", () => {
  const rows = run(
    `"赌神 神探 一步之遥 老狐狸 信任派 天选之人 外交家 双面间谍 神枪手 屡败屡战 绝不信任 老好人 千面人 虚晃一枪 独行侠 迷雾之中 情报员 调查员 观察者".split(" ").map((title) => ownLine({ title, line: "数字 3 和 2" }))`,
  );
  assert.equal(rows.length, 19);
  for (const [zh, en] of rows) {
    assert.doesNotMatch(zh + en, /[!！]|恭喜|undefined/);
    assert.doesNotMatch(en, /[一-龥]/);
  }
  // An unknown title falls back to the rules' own sentence.
  assert.equal(run(`ownLine({ title: "新头衔", line: "原句" })`)[0], "原句");
});
