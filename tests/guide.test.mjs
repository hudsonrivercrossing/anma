import { setup } from "./ui-fixture.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";

test("one button walks the whole lesson and leaves practice untouched", () => {
  const w = setup("https://example.test/?guide=1");
  try {
    const root = w.document.getElementById("briefing");
    const press = (label) => {
      const btn = [
        ...root.querySelectorAll(".guideActions button, .guideTop button"),
      ].find((b) => b.textContent === label);
      assert.ok(btn, label + " " + root.textContent);
      btn.click();
    };
    const next = () => root.querySelector(".guideActions .gold").click();
    assert.ok(root.querySelector(".lesson0"));
    w.eval("closePop();launch();rules()");
    const snapshot = () =>
      w.eval('JSON.stringify([read("state"),seed,T,P,i,r,v,mask])');
    const before = snapshot();
    // Nothing inside the picture can be pressed; it is shown, not played.
    assert.ok(root.querySelector(".lesson").hasAttribute("inert"));
    press("翻开我的身份牌");
    assert.ok(root.querySelector(".roleReveal"));
    next(); // to the check
    assert.equal(root.querySelectorAll(".guideTargets button").length, 4);
    next(); // the check happens
    assert.match(root.textContent, /科尔就是黑熊/);
    assert.match(root.textContent, /还剩 24 种可能/);
    assert.equal(root.querySelectorAll("td.y").length, 2);
    next(); // to the whisper
    assert.doesNotMatch(root.textContent, /已见/);
    // Four presses, four endings, in a fixed order.
    for (const [n, line] of [
      [1, /你收到一个空信封/],
      [2, /两个空信封/],
      [3, /你递回去的信封是空的/],
      [4, /各得一条真线索/],
    ]) {
      next();
      assert.match(root.textContent, line);
      assert.match(root.textContent, new RegExp("已见 " + n + " \\/ 4"));
    }
    press("玩法速查");
    assert.equal(root.querySelectorAll(".reference").length, 8);
    press("试玩教学");
    next(); // to the Mask
    next(); // the blind swap happens
    assert.match(root.textContent, /你现在是赤狐/);
    next(); // to the solve
    next(); // a wrong guess first
    assert.match(root.textContent, /猜错了/);
    assert.match(root.textContent, /停一轮/);
    next(); // then the right one
    assert.match(root.textContent, /破案成功/);
    press("完成教学");
    press("返回牌桌");
    assert.equal(snapshot(), before);
    assert.equal(w.document.getElementById("pop").open, false);
  } finally {
    w.close();
  }
});
