import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch(),
  url = process.env.TEST_URL;
try {
  await Promise.all(
    [320, 390, 430].map(async (width, t) => {
      const p = await browser.newPage({
        viewport: { width, height: [640, 844, 932][t] },
        isMobile: true,
        hasTouch: true,
        reducedMotion: "reduce",
      });
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.setDefaultTimeout(5500);
      try {
        for (const lang of ["zh", "en"]) {
          const snap = async (name) => {
            await p.waitForTimeout(100);
            await p.screenshot({
              path: "visual/" + width + lang + name + ".png",
            });
            assert(
              await p.evaluate(
                () => document.documentElement.scrollWidth <= innerWidth,
              ),
              name,
            );
          };
          await p.goto(url);
          await p.evaluate(
            ([t, lang]) => {
              theme(t);
              if (en !== (lang === "en")) switchLang();
            },
            [t, lang],
          );
          await p.locator(".homeFlip").tap();
          await snap("home");
          await p.locator(".play .gold").first().tap();
          await snap("form");
          await p.goto(url + "?replay=cards");
          await snap("score");
          await p.locator(".ticketIndex button").last().tap();
          await p.locator(".nextScene").tap();
          await snap("story");
          await p.locator(".ticketFlip canvas").last().tap();
          await snap("back");
          await p.evaluate(() => {
            navigator.canShare = () => true;
            navigator.share = async ({ files }) => {
              window.sent = files[0].name;
            };
          });
          await p.locator(".ticketShare").last().tap();
          await snap("share");
          assert.equal(await p.evaluate(() => window.sent), undefined);
          await p.locator(".confirmShare").click();
          await p.waitForFunction(() => window.sent === "ANMA-story.png");
          await p.locator("#pop > .bar button").click();
          await p.locator(".detailEntry").tap();
          await snap("details");
          await p.locator(".tabs button").last().click();
          await snap("replay");
          await p.goto(url + "?demo=b");
          await snap("board");
          await p.locator(".myRole").click();
          await snap("identity");
        }
        assert.deepEqual(errors, []);
      } catch (err) {
        console.log(errors);
        await p.screenshot({ path: "visual/error" + width + ".png" });
        throw err;
      }
    }),
  );
} finally {
  await browser.close();
}
