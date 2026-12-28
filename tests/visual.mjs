import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ isMobile: true, hasTouch: true });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("https://hudsonrivercrossing.github.io/anma/?demo=b");
  await page.waitForSelector("#dispatch strong");
  for (const [n, width, height] of [
    [0, 390, 844],
    [1, 320, 640],
    [2, 430, 932],
  ]) {
    await page.setViewportSize({ width, height });
    for (const english of [false, true]) {
      await page.evaluate(
        ([n, english]) => {
          theme(n);
          if (en !== english) switchLang();
          replayBoard("b");
          if (n === 1) {
            i = 4;
            waitBoard("等待 " + tag(i) + " 行动");
          }
          if (n === 2) {
            P[0].log[0] =
              "R3　你合作，对方背叛。收到 无。送出 P4 ≠ C（R1 · 面具前）";
            P[0].f.pop();
            P[0].k = all.filter((s) => s[0] === "B");
            previousHands.set("practice/0", { entry: "", count: 120 });
            turnPanel("void 0", "void 0");
          }
        },
        [n, english],
      );
      await page.waitForTimeout(950);
      await page.screenshot({
        path: "visual/" + n + (english ? "en" : "zh") + ".png",
      });
      assert(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            document.querySelector("#dispatch summary").getBoundingClientRect()
              .bottom <
              document.querySelector("#dock").getBoundingClientRect().top,
        ),
      );
    }
  }
  await page.evaluate(() => {
    replayBoard("b");
    if (!$("remaining").querySelector(".g1")) throw Error("missing segments");
    P[0].log.unshift("R4　截获　P3 是 D", "R4　截获　P5 是 F");
    P[0].k = P[0].k.filter((s) => s[2] === "D" && s[4] === "F");
    turnPanel("void 0", "void 0");
    if (
      !document.querySelector(".intelFlash")?.textContent.includes("Cole") ||
      !$("dispatch").textContent.includes("Iris")
    )
      throw Error("leaks");
    aux = false;
    grid();
    if ($("remaining").querySelector(".gauge")) throw Error("manual mode");
    aux = true;
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(() => {
    replayBoard("b");
    if (
      !document.querySelector(".fresh") ||
      document.querySelector(".choices b").getAnimations().length
    )
      throw Error("motion");
    for (const n of [12, 3, 2, 1]) {
      P[0].k = P[0].k.slice(0, n);
      turnPanel("void 0", "void 0");
      if (+$("remaining").dataset.mark !== n)
        throw Error("missing milestone " + n);
    }
    if (!document.querySelector("#dock button:last-child.gold"))
      throw Error("solve");
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const key of ["meter", "motion", "card"]) {
    await page.goto(
      "https://hudsonrivercrossing.github.io/anma/?studio=" + key,
    );
    await page.waitForSelector("#sandbox");
    if (key === "motion")
      await page.evaluate(() => {
        for (let j = 0; j < 10; j++) runScene(j);
        runScene(5);
      });
    if (key === "meter") await page.evaluate(() => setMeter(5));
    if (key === "card")
      await page.evaluate(() => {
        if (!portrait.story || !$("print").getAttribute("aria-label"))
          throw Error("Story");
        portrait.story = false;
        for (let j = 0; j < 6; j++) cycleCard();
        portrait.story = true;
        tall = true;
        paintDossier();
        if ($("print").height !== 1920) throw Error("ratio");
        tall = false;
        paintDossier();
      });
    await page.waitForTimeout(520);
    await page.screenshot({ path: "visual/" + key + ".png" });
    assert(
      await page.evaluate(
        () => !live && document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  await page.goto("https://hudsonrivercrossing.github.io/anma/?guide=1");
  await page.waitForSelector("#briefing .lesson0");
  for (const [width, height, english, skin] of [
    [320, 640, false, 1],
    [390, 844, true, 0],
    [430, 932, false, 2],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(
      ([english, skin]) => {
        if (en !== english) switchLang();
        theme(skin);
        briefing();
      },
      [english, skin],
    );
    for (let step = 0; step <= 5; step++) {
      await page.evaluate((step) => {
        tutorialStep(step);
        if (step === 1) {
          lesson.checked = 4;
          drawLesson();
        }
        if (step === 2) {
          lesson.share = true;
          drawLesson();
        }
        if (step === 3) {
          lesson.swap = true;
          drawLesson();
        }
      }, step);
      await page.waitForTimeout(step === 0 ? 2500 : 480);
      assert(
        await page.evaluate(() => $("pop").scrollWidth <= $("pop").clientWidth),
      );
      if (width === 320 || step === 1 || step === 4)
        await page.screenshot({
          path: "visual/lesson-" + width + "-" + step + ".png",
        });
    }
  }
  await page.goto("https://hudsonrivercrossing.github.io/anma/?replay=1");
  await page.waitForSelector("#caseRange");
  for (const [width, height, english, skin] of [
    [320, 640, false, 1],
    [390, 844, true, 0],
    [430, 932, false, 2],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(
      ([english, skin]) => {
        if (en !== english) switchLang();
        theme(skin);
        sampleReplay();
      },
      [english, skin],
    );
    await page.locator("#caseNext").click();
    assert(
      await page.evaluate(
        () =>
          $("caseProgress").textContent ===
            Number(caseReview.events[caseReview.selected].progress.toFixed(1)) +
              "%" && !$("caseBits").textContent.includes("<span"),
      ),
    );
    await page.locator(".caseJump").last().click();
    assert.equal(
      await page.evaluate(() => caseReview.events[caseReview.selected].kind),
      "面具",
    );
    await page.locator("#caseRange").press("End");
    assert.equal(await page.evaluate(() => caseReview.selected), 7);
    await page.locator(".caseJump").first().click();
    await page.waitForTimeout(240);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.screenshot({
      path: "visual/replay-" + width + ".png",
      fullPage: true,
    });
  }
  await page.goto("https://hudsonrivercrossing.github.io/anma/?verdict=1");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => {
    if (en) switchLang();
    theme(0);
    previewVerdict();
    tryVerdict(0);
  });
  for (const kind of ["miss", "end", "success"]) {
    if (kind === "success") await page.evaluate(() => tryVerdict(1));
    await page.waitForSelector('#verdict[data-kind="' + kind + '"]');
    if (kind === "success")
      assert.equal(await page.locator(".verdictRoles i").count(), 5);
    await page.waitForTimeout(kind === "success" ? 800 : 450);
    await page.screenshot({ path: "visual/verdict-" + kind + ".png" });
    await page.locator("#verdict button").click();
  }
  await page.goto("https://hudsonrivercrossing.github.io/anma/");
  await page.evaluate(() => {
    if (!en) switchLang();
  });
  await page.screenshot({ path: "visual/brand.png" });
  await page.goto(
    "https://hudsonrivercrossing.github.io/anma/recap-demo.html#b",
  );
  page.on("pageerror", (e) => console.log(e.message));
  page.setDefaultTimeout(11000);
  await page.waitForSelector("#front canvas");
  for (const [width, height] of [
    [320, 640],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    for (const mode of [0, 1, 2]) {
      await page.locator("nav button").nth(mode).tap();
      if (mode === 1) {
        await page.locator("#flip").tap();
        await page.waitForTimeout(500);
        assert(await page.locator("#flip.flipped").count());
      }
      if (mode === 2) await page.locator("#grid button").nth(2).tap();
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await page.screenshot({
        path: "visual/cards-" + width + "-" + mode + ".png",
        fullPage: false,
      });
      await page.locator("#export").tap();
      await page.waitForSelector("#sheet[open]");
      await page.waitForFunction(
        () => !document.querySelector("#save").disabled,
      );
      assert(await page.locator("#save").isVisible());
      assert(await page.evaluate(() => file.size > 1000));
      if (mode !== 2)
        assert(
          await page.evaluate(
            () =>
              document.querySelector("#preview canvas").toDataURL() ===
              document.querySelector("#front canvas").toDataURL(),
          ),
        );
      await page.locator("#sheet .line button").tap();
    }
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
