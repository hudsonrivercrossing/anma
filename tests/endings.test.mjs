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
  // "Nearly" needs almost nothing left, not just second place.
  assert.equal(end({ left: 3, rank: 2 }, {}), "Nearly there");
  assert.equal(end({ left: 40, rank: 2 }, {}), "The train has arrived");
  // What a player did outranks where they placed.
  assert.equal(end({ left: 4, rank: 2 }, { leaks: 2 }), "Secrets found you");
  assert.equal(end({ left: 9, rank: 3 }, { leaks: 2 }), "Secrets found you");
  // A betrayal is seen by the partner at once, so the line claims no secrecy.
  assert.equal(end({ left: 9, rank: 4 }, { fox: 2 }), "Your lies found buyers");
  assert.equal(end({ left: 30, rank: 5 }, {}), "The train has arrived");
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
  assert.match(line({ left: 1 }, base)[0], /列车先到站了/);
  assert.match(line({ left: 6 }, { ...base, fox: 2 })[1], /2 betrayals landed/);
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

test("two leaks count as one story only when one whisper caused both", () => {
  const titles = (lines) =>
    run(
      `storyOptions(personalLog(${JSON.stringify(lines)}, 0)).map((s) => s[1][0] + "·" + s[1][3])`,
    );
  // Newest first. Both leaks follow the same whisper announcement.
  const one = ["R5　截获　P4 是 A", "R5　截获　P2 是 C", "R5　P2 与 P4 密谈"];
  assert.equal(titles(one)[0], "隔墙有耳·我却听见了两个身份。");
  // Same round, but two different whispers each leaked one role.
  const two = [
    "R5　截获　P4 是 A",
    "R5　P4 与 P5 密谈",
    "R5　截获　P2 是 C",
    "R5　P2 与 P3 密谈",
  ];
  assert.equal(titles(two)[0], "隔墙有耳·倒是我，听见了秘密。");
});

test("a save from older rules is cleared with a way to start again", () => {
  const w2 = setup();
  try {
    w2.eval(`launch(true)`);
    const good = w2.eval(`read("state")`);
    assert.equal(
      w2.eval(`staleSave(JSON.parse(${JSON.stringify(good)}))`),
      false,
    );
    const old = JSON.parse(good);
    old.d = 2;
    old.T = "ABCDG";
    w2.eval(
      `write("state", ${JSON.stringify(JSON.stringify(old))}); goHome(); restore()`,
    );
    assert.equal(w2.eval(`read("state")`), "");
    assert.match(
      w2.document.querySelector("#titlebar").textContent,
      /无法继续|can’t be resumed/,
    );
    assert(w2.document.querySelector("#content .gold"));
    w2.eval(`write("state", "{broken"); restore()`);
    assert.equal(w2.eval(`read("state")`), "");
  } finally {
    w2.close();
  }
});

test("a refused or lost ready request does not leave the button stuck", () => {
  const w3 = setup("https://example.org/?replay=cards");
  try {
    w3.eval(`live = { code: "ABC234", host: 0, z: 1, fill: true, match: 2, leaders: [], players: [
      { nick: "DJ", online: true }, { nick: "Yu", online: true }, { nick: "Lo", online: true }], game: { w: 0 } };
      H = 3; v = 1; active = true; busy = false; ws = { readyState: 1, send() {}, close() {} };
      showResults(rankMatch(P, w, 3, 120), [], 1000);`);
    const button = () => w3.document.querySelector(".finish + .dock .gold");
    button().click();
    assert.equal(button().disabled, true);
    // The server never confirmed. Any later state message redraws the dock.
    w3.eval(`busy = false; resultsDock()`);
    assert.equal(button().disabled, false);
    assert.match(button().textContent, /再来一局|Play again/);
    // Once the server does confirm, the dock shows the ready state instead.
    w3.eval(`live.players[1].ready = true; resultsDock()`);
    assert.match(
      w3.document.querySelector(".finish + .dock").textContent,
      /已准备|Ready/,
    );
    assert(w3.document.querySelector(".finish + .dock .detailEntry"));
  } finally {
    w3.eval("clearTimeout(timer)");
    w3.close();
  }
});

test("settings end with the release number from the page's stylesheet stamp", () => {
  run("settings()");
  const stamp = w.document
    .querySelector('link[href*="style.css?v="]')
    .getAttribute("href")
    .match(/v=(\d+)/)[1];
  assert.match(
    w.document.querySelector(".buildNote").textContent,
    // Both languages are in the markup; only one is shown.
    new RegExp("version " + stamp + " 版"),
  );
  run("closePop()");
});

test("the stamp card shows one stamp a game, a new one first, and keeps it", () => {
  const w = setup();
  try {
    w.eval("launch()");
    const titles = w.eval("scenesByEvent.slice(0, 4).map((s) => s[1][0])");
    // Three of four already collected: the fourth is the one shown, every time.
    w.eval(
      `write("stamps", JSON.stringify(${JSON.stringify(titles.slice(0, 3))}))`,
    );
    for (let n = 0; n < 12; n++) {
      w.eval("startedAt = " + (1000 + n));
      assert.equal(
        w.eval("pickStamp(scenesByEvent.slice(0, 4))[1][0]"),
        titles[3],
      );
    }
    // The same game keeps its stamp however often the results are redrawn.
    w.eval(`write("stamps", "[]"); startedAt = 5000`);
    const first = w.eval("pickStamp(scenesByEvent.slice(0, 4))[1][0]");
    for (let n = 0; n < 12; n++)
      assert.equal(w.eval("pickStamp(scenesByEvent.slice(0, 4))[1][0]"), first);
    // With everything collected it still shows one.
    w.eval(
      `write("stamps", JSON.stringify(${JSON.stringify(titles)})); startedAt = 6000`,
    );
    assert(
      titles.includes(w.eval("pickStamp(scenesByEvent.slice(0, 4))[1][0]")),
    );
  } finally {
    w.close();
  }
});
