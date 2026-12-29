import { chromium, webkit, devices } from "playwright";
import assert from "node:assert/strict";
for (const [type, profile] of [
  [chromium, "Pixel 7"],
  [webkit, "iPhone 13"],
]) {
  const browser = await type.launch();
  try {
    const page = await browser.newPage({
      ...devices[profile],
      reducedMotion: "reduce",
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const url = "https://hudsonrivercrossing.github.io/anma/";
    await page.addInitScript(() => {
      Object.defineProperties(navigator, {
        canShare: {
          configurable: true,
          value: ({ files }) =>
            files.length === 1 && files[0].type === "image/png",
        },
        share: {
          configurable: true,
          value: async ({ files }) => {
            const f = files[0],
              bytes = new DataView(await f.arrayBuffer());
            window.handoff = [f.name, bytes.getUint32(16), bytes.getUint32(20)];
          },
        },
      });
    });
    await page.goto(url + "?studio=card");
    await page.locator(".nativeShare").click();
    await page.waitForFunction(() => window.handoff);
    assert.deepEqual(await page.evaluate(() => window.handoff), [
      "ANMA.png",
      1080,
      1350,
    ]);
    await page.evaluate(() => {
      window.handoff = null;
      portrait.story = false;
      tall = true;
      paintDossier();
    });
    await page.locator(".nativeShare").click();
    await page.waitForFunction(() => window.handoff);
    assert.deepEqual(await page.evaluate(() => window.handoff), [
      "ANMA.png",
      1080,
      1920,
    ]);
    await page.evaluate(() =>
      Object.defineProperty(navigator, "canShare", { value: () => false }),
    );
    await page.locator(".nativeShare").click();
    await page.waitForFunction(
      () => document.querySelector("#printStatus").textContent.length > 0,
    );
    await page.goto(url + "?verdict=1");
    await page.locator(".verdictDemo .gold").click();
    await page.locator('#verdict[data-kind="miss"] button').click();
    await page.locator('#verdict[data-kind="end"] button').click();
    await page.locator(".verdictDemo button").nth(1).click();
    await page.locator('#verdict[data-kind="success"] button').click();
    // The final reveal waits for a tap.
    await page.locator('#verdict[data-kind="end"] button').click();
    await page.waitForSelector("#verdict", { state: "detached" });
    assert.deepEqual(errors, []);
    console.log(
      "PASS",
      profile,
      "simulated file handoff, fallback and reduced motion",
    );
  } finally {
    await browser.close();
  }
}
