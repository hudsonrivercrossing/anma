import { setup } from "./ui-fixture.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";

test("practice guess resolves before a bot victory, including a lasting miss note", () => {
  const w = setup();
  try {
    w.eval(
      `launch();r=4;P[1].k=[T];picks=[...P[0].k.find(s=>s!==T)];submitAnswer()`,
    );
    assert.equal(w.eval("w"), 1);
    assert.equal(w.eval("verdictActive"), "miss");
    assert(w.document.body.classList.contains("caseClosing"));
    assert(w.document.querySelector(".verdictNote"));
    w.document.querySelector("#verdict button").click();
    assert.equal(w.eval("verdictActive"), "end");
    assert.match(w.document.querySelector("#verdict").textContent, /麦克斯/);
    // Alone against bots there is no table to read to: straight to results.
    w.eval("nextVerdict()");
    assert.equal(w.document.querySelector("#verdict"), null);
    assert(!w.document.body.classList.contains("caseClosing"));
    assert(w.document.querySelector("#standings"));
    // The table card opens from the results and draws every seat.
    assert(w.document.querySelector(".tableEntry"));
    w.eval("start();r=3;picks=[...T];submitAnswer()");
    assert.equal(w.eval("verdictActive"), "success");
    assert(!w.document.querySelector(".verdictNote"));
    w.eval("nextVerdict()");
    assert.equal(w.eval("verdictActive"), "end");
    // With people at the table the titles are read out: last place first,
    // seats that finished level together, the winner alone at the end.
    // With people at the table the reveal does not name the winner.
    w.eval("H = 2; verdictQueue.unshift('end'); nextVerdict()");
    assert.match(
      w.document.querySelector("#verdict").textContent,
      /有人先猜中了/,
    );
    assert.equal(w.document.querySelector(".verdictRoles"), null);
    w.eval("nextVerdict()");
    assert.equal(w.eval("verdictActive"), "titles");
    const open = () => w.document.querySelectorAll(".titleSeat:not(.sealed)");
    assert.equal(w.document.querySelectorAll(".titleSeat").length, 5);
    assert.equal(open().length, 0);
    assert.equal(w.document.querySelector(".titleSeat .rank"), null);
    // It runs by itself; here each step is taken by hand.
    assert.equal(w.document.querySelector("#verdict .gold"), null);
    let steps = 0,
      before = 0;
    while (open().length < 5) {
      w.eval("titlesStep()");
      assert(open().length > before);
      if (open().length < 5)
        assert.equal(w.document.querySelector(".titleSeat.winner"), null);
      before = open().length;
      assert(++steps <= 5);
    }
    w.eval("titlesStep()");
    assert.match(
      w.document.querySelector("#verdict .gold").textContent,
      /查看结果/,
    );
    assert.equal(w.document.querySelectorAll(".titleSeat.winner").length, 1);
    assert.match(
      w.document.querySelector(".titleSeat .rank").textContent,
      /破案/,
    );
    // Skip leaves the read-out at once.
    w.eval("titlesAt = 0; drawTitles()");
    w.document.querySelector("#verdict button.plain").click();
    assert.equal(w.document.querySelector("#verdict"), null);
  } finally {
    w.close();
  }
});
test("one socket update may include both a personal miss and a winner", () => {
  const w = setup();
  try {
    w.eval(`H=1;v=0;w=3;
 var mockState=(step,w,log)=>({match:3,z:0,code:"TEST",game:{step,w,mine:{log}}})
 var initial=mockState(1,-1,[]),endState=mockState(2,3,["R4　P1 破案失败"])
 onlineVerdict(initial,endState)`);
    assert.equal(w.eval("verdictActive"), "miss");
    w.eval("nextVerdict();onlineVerdict(endState,endState)");
    assert.equal(w.eval("verdictActive"), "end");
    w.eval("nextVerdict();onlineVerdict(undefined,endState)");
    assert.equal(w.document.querySelector("#verdict"), null);
    w.eval('onlineVerdict(initial,mockState(3,-1,["R4　P2 破案失败"]))');
    assert.equal(w.document.querySelector("#verdict"), null);
    w.eval('onlineVerdict(initial,mockState(3,-1,["R4　P1 破案失败"]))');
    assert.equal(w.eval("verdictActive"), "miss");
    assert(!w.document.body.classList.contains("caseClosing"));
  } finally {
    w.close();
  }
});
test("personal miss persists after feedback expires, including restored results", () => {
  const win = setup();
  try {
    win.eval(
      "launch();r=4;P[1].k=[T];picks=[...P[0].k.find(s=>s!==T)];submitAnswer();clearVerdict();showResults(finalState.rows)",
    );
    assert.match(
      win.document.querySelector(".verdictNote").textContent,
      /4.*破案失败/,
    );
    assert(win.document.querySelectorAll(".tabs button")[1].hidden);
    win.eval(
      'live={host:0,players:[{nick:"A"}]};v=0;P[0].trace=P[0].metrics.trace;showResults(finalState.rows)',
    );
    assert.match(
      win.document.querySelector(".verdictNote").textContent,
      /4.*破案失败/,
    );
    assert.match(win.document.querySelector(".dock").textContent, /再来一局/);
    assert(win.document.querySelector(".dock .leave"));
  } finally {
    win.close();
  }
});
test("reading survives other turns until personal decisions or settlement", () => {
  const win = setup();
  try {
    for (const [kind, i, w, expected] of [
      ["turn", 1, -1, true],
      ["draw", 1, -1, true],
      ["vote", 1, -1, false],
      ["turn", 0, -1, false],
      ["wait", 1, 2, false],
    ]) {
      assert.equal(
        win.eval(
          'keepReading({open:true,dataset:{panel:"guide"}},{game:{}},{z:0,game:' +
            JSON.stringify({ phase: { kind }, i, w }) +
            "})",
        ),
        expected,
      );
    }
  } finally {
    win.close();
  }
});
test("hidden page holds a private miss and restores its timer", () => {
  const win = setup();
  try {
    const doc = win.document;
    Object.defineProperty(doc, "hidden", { value: false, configurable: true });
    win.eval('launch();missVerdict("CABDF")');
    assert.equal(doc.querySelector(".verdictRoles").textContent, "CABDF");
    Object.defineProperty(doc, "hidden", { value: true, configurable: true });
    doc.dispatchEvent(new win.Event("visibilitychange"));
    assert(win.eval("verdictRemaining>=1000"));
    Object.defineProperty(doc, "hidden", { value: false, configurable: true });
    doc.dispatchEvent(new win.Event("visibilitychange"));
    assert(win.eval("verdictDue>performance.now()"));
    win.eval("readingNotice(true)");
    assert(doc.getElementById("readingNotice"));
    win.eval("endNotice()");
    assert(!doc.getElementById("readingNotice"));
  } finally {
    win.close();
  }
});
test("back before drawing costs nothing and folding a check cannot reroll", () => {
  const win = setup();
  try {
    win.eval("launch()");
    const doc = win.document;
    const snapshot = () =>
      win.eval("JSON.stringify([seed,T,P,r,i,mask,countdown])");
    const original = snapshot();
    doc.querySelector("#dock .row button").click();
    doc.querySelector("#dock .row button").click();
    assert.equal(snapshot(), original);
    doc.querySelector("#dock .row button").click();
    doc.querySelector(".drawConfirm").click();
    const drawn = snapshot(),
      card = doc.querySelector(".drawn").textContent;
    doc.querySelector(".foldCheck").click();
    assert(doc.querySelector("#checkDecision").hidden);
    doc.querySelector("#resumeCheck button").click();
    assert.equal(doc.querySelector(".drawn").textContent, card);
    assert.equal(snapshot(), drawn);
  } finally {
    win.close();
  }
});
