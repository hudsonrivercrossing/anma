import { JSDOM } from "jsdom";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";

function setup() {
  const dom = new JSDOM(readFileSync("index.html", "utf8"), {
    url: "https://example.org/",
    runScripts: "dangerously",
  });
  const w = dom.window;
  w.scrollTo = () => {};
  w.HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  for (const el of [...w.document.querySelectorAll("script[src]")]) {
    const tag = w.document.createElement("script");
    tag.textContent = readFileSync(
      el.getAttribute("src").split("?")[0],
      "utf8",
    );
    w.document.body.append(tag);
  }
  return w;
}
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
    assert.match(w.document.querySelector("#verdict").textContent, /小麦/);
    w.eval("nextVerdict()");
    assert(!w.document.body.classList.contains("caseClosing"));
    assert(w.document.querySelector("#standings"));
    w.eval("start();r=3;picks=[...T];submitAnswer()");
    assert.equal(w.eval("verdictActive"), "success");
    assert(!w.document.querySelector(".verdictNote"));
    w.eval("nextVerdict()");
    assert.equal(w.eval("verdictActive"), "end");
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
