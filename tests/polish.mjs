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
              // Two themes over three widths and two languages covers both.
              theme((t + (lang === "en")) % 2);
              // The share ratio is remembered. Each pass starts from 4:5.
              write("ratio", "");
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
          await p.locator(".ticketIndex button").nth(1).tap();
          await snap("role");
          if (width === 390) {
            const issues = await p.evaluate(() => {
              const c = document.createElement("canvas"),
                ctx = c.getContext("2d"),
                issues = [];
              c.width = 1080;
              const draw = ctx.fillText.bind(ctx);
              let boxes = [];
              ctx.fillText = (s, x, y, max) => {
                if (x === 540) {
                  const metrics = ctx.measureText(s);
                  boxes.push([
                    s,
                    y - metrics.actualBoundingBoxAscent,
                    y + metrics.actualBoundingBoxDescent,
                  ]);
                }
                draw(s, x, y, max);
              };
              for (const role of "ABCDEF")
                for (const title of "赌神 神探 一步之遥 老狐狸 信任派 天选之人 外交家 双面间谍 神枪手 屡败屡战 绝不信任 老好人 千面人 虚晃一枪 独行侠 迷雾之中 情报员 调查员 观察者".split(
                  " ",
                ))
                  for (const tall of [false, true]) {
                    c.height = tall ? 1920 : 1350;
                    boxes = [];
                    drawTicket(c, { role, title }, tall);
                    if (
                      boxes.length !== 3 ||
                      boxes.some(
                        (b, i) =>
                          b[2] >= c.height - 221 ||
                          (i && b[1] < boxes[i - 1][2] + 10),
                      )
                    )
                      issues.push([role, title, boxes]);
                  }
              return issues;
            });
            assert.deepEqual(issues, []);
          }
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
          await p.locator(".ratioSwitch").tap();
          await p.waitForFunction(
            () =>
              $("print").height === 1920 &&
              !document.querySelector(".confirmShare").disabled,
          );
          await snap("vertical");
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
