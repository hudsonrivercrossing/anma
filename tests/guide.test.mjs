import { setup } from "./ui-fixture.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";

test("guided choices, private branches and reference leave practice untouched", () => {
  const w = setup("https://example.test/?guide=1");
  try {
    const root = w.document.getElementById("briefing");
    const press = (label) => {
      const btn = [...root.querySelectorAll("button")].find(
        (b) => b.textContent === label,
      );
      assert.ok(btn, label + " " + root.textContent);
      btn.click();
    };
    assert.ok(root.querySelector(".lesson0"));
    w.eval("closePop();launch();rules()");
    const snapshot = () =>
      w.eval('JSON.stringify([read("state"),seed,T,P,i,r,v,mask])');
    const before = snapshot();
    press("翻开我的身份");
    assert.equal(root.querySelectorAll("td.y").length, 1);
    press("开始试玩");
    press("科尔");
    assert.match(root.textContent, /24 种/);
    press("换个人试试");
    press("麦克斯");
    assert.match(root.textContent, /96 种/);
    press("下一步");
    press("背叛");
    // Max betrays first, so two betrayals are the opening outcome.
    assert.match(root.textContent, /身份泄露/);
    assert.match(root.textContent, /两个空信封/);
    assert.match(root.textContent, /已见 1 \/ 4/);
    press("同一人截获");
    assert.equal(root.querySelectorAll(".tradePaths span").length, 2);
    press("更改我的选择");
    assert.match(root.textContent, /没有收到线索/);
    press("如果麦克斯合作呢？");
    assert(root.querySelector(".exchange"));
    assert.match(root.textContent, /已见 3 \/ 4/);
    press("玩法速查");
    assert.equal(root.querySelectorAll(".reference").length, 8);
    press("试玩教学");
    press("下一步");
    press("不换身份");
    press("试试另一种选择");
    press("下一步");
    press("A · 信天翁");
    press("提交答案");
    press("下一轮 · 等待");
    press("提交答案");
    assert.match(root.textContent, /破案成功/);
    press("完成教学");
    press("返回牌桌");
    assert.equal(snapshot(), before);
    assert.equal(w.document.getElementById("pop").open, false);
  } finally {
    w.close();
  }
});
