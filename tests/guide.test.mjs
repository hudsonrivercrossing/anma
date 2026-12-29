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
    press("翻开我的身份牌");
    assert.ok(root.querySelector(".roleReveal"));
    press("下一步");
    press("科尔");
    assert.match(root.textContent, /还剩 24 种可能/);
    assert.equal(root.querySelectorAll("td.y").length, 2);
    press("上一步");
    press("翻开我的身份牌");
    press("下一步");
    press("麦克斯");
    assert.match(root.textContent, /还剩 96 种可能/);
    press("下一步");
    // Max betrays until both of those endings have been seen, then cooperates.
    press("背叛");
    assert.match(root.textContent, /两个空信封/);
    assert.match(root.textContent, /已见 1 \/ 4/);
    press("合作");
    assert.match(root.textContent, /空信封/);
    press("合作");
    assert.match(root.textContent, /各得一条真线索/);
    press("背叛");
    assert.match(root.textContent, /已见 4 \/ 4/);
    press("玩法速查");
    assert.equal(root.querySelectorAll(".reference").length, 8);
    press("试玩教学");
    press("下一步");
    press("盲换身份");
    assert.match(root.textContent, /你现在是赤狐/);
    press("下一步");
    press("信天翁");
    assert.match(root.textContent, /猜错了/);
    press("再猜一次");
    press("白鹿");
    assert.match(root.textContent, /破案成功/);
    press("完成教学");
    press("返回牌桌");
    assert.equal(snapshot(), before);
    assert.equal(w.document.getElementById("pop").open, false);
  } finally {
    w.close();
  }
});
