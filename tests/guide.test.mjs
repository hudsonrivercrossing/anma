import { JSDOM } from "jsdom";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
test("guided choices, private branches and reference leave practice untouched", () => {
  const dom = new JSDOM(readFileSync("index.html", "utf8"), {
    url: "https://example.test/?guide=1",
    runScripts: "dangerously",
  });
  const w = dom.window;
  try {
    w.scrollTo = () => {};
    w.HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    w.HTMLDialogElement.prototype.close = function () {
      this.open = false;
    };
    for (const source of [...w.document.querySelectorAll("script[src]")]) {
      const script = w.document.createElement("script");
      script.textContent = readFileSync(
        source.getAttribute("src").split("?")[0],
        "utf8",
      );
      w.document.body.append(script);
    }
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
    press("开始试玩");
    press("麦克斯");
    assert.match(root.textContent, /96 种/);
    press("下一步");
    press("背叛");
    press("如果麦克斯背叛呢？");
    assert.match(root.textContent, /身份泄露/);
    press("玩法速查");
    press("试玩教学");
    press("下一步");
    press("盲换身份");
    press("下一步");
    press("A · 信天翁");
    press("提交答案");
    press("下一轮 · 等待");
    press("提交答案");
    assert.match(root.textContent, /破案成功/);
    press("返回牌桌");
    assert.equal(snapshot(), before);
    assert.equal(w.document.getElementById("pop").open, false);
  } finally {
    w.close();
  }
});
