import { chromium } from "playwright";
import assert from "node:assert/strict";
const url =
  process.env.TEST_URL || "https://hudsonrivercrossing.github.io/anma/";
const browser = await chromium.launch();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const errors = [];
async function open(href) {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.log("script error", e.message);
  });
  page.setDefaultTimeout(15000);
  await page.goto(href);
  return page;
}
async function play(n, d) {
  let host = await open(url);
  let tabs = [host];
  assert.equal(await host.locator("#home .play button:visible").count(), 3);
  await host.locator("#gear").click();
  assert.equal(await host.locator(".prefs .skins button").count(), 2);
  assert.equal(await host.locator(".prefs [role=switch]").count(), 2);
  await host.getByRole("button", { name: "English", exact: true }).click();
  await host.locator("#pop > .bar button").click();
  assert.equal(
    await host.evaluate(() => english("还剩 24 种可能，你押中了正确答案。")),
    "You picked the right answer out of 24 possibilities.",
  );
  assert.equal(await host.locator("#pen").count(), 0);
  await host.getByRole("button", { name: "How to play", exact: true }).click();
  await host.getByText("00:05 · The Last Night Train").waitFor();
  const guideClick = async (name) => {
    await host
      .locator("#briefing")
      .getByRole("button", { name, exact: true })
      .click();
    assert(
      await host.evaluate(() => $("pop").scrollWidth <= $("pop").clientWidth),
    );
  };
  // One button walks the lesson; the options inside are shown, not pressed.
  await guideClick("Turn over my card");
  assert.equal(await host.locator(".lesson0 .roleReveal").count(), 1);
  await guideClick("Next");
  await guideClick("Next");
  await host.getByText("Cole is the Bear.", { exact: true }).waitFor();
  assert.equal(await host.locator(".lesson td.newest").count(), 1);
  assert.match(
    await host.locator(".lessonSaid .cause").innerText(),
    /24 possibilities left/,
  );
  await guideClick("Next");
  for (let seen = 1; seen <= 4; seen++) {
    await guideClick("Next");
    await host.getByText(seen + " of 4 outcomes seen").waitFor();
  }
  await guideClick("Next");
  await guideClick("Next");
  await host.getByText("You are now the Fox.", { exact: false }).waitFor();
  await guideClick("Next");
  await guideClick("Next");
  await host.getByText("Wrong. Max is not the Albatross.").waitFor();
  await guideClick("Next");
  await host.getByText("Case solved", { exact: true }).waitFor();
  await guideClick("Quick guide");
  assert.equal(await host.locator(".reference").count(), 8);
  await host.locator("#briefing summary").first().click();
  await guideClick("Walkthrough");
  await host.getByText("Case solved", { exact: true }).waitFor();
  await host.getByRole("button", { name: "Close", exact: true }).click();
  await host.locator("#gear").click();
  assert.equal(await host.locator(".prefs .skins button").count(), 2);
  assert.equal(await host.locator(".prefs [role=switch]").count(), 2);
  await host.getByRole("button", { name: "中文", exact: true }).click();
  await host.locator("#pop > .bar button").click();
  await host.getByText("创建房间", { exact: true }).click();
  assert.equal(await host.locator("#level, #rule").count(), 0);
  assert(await host.locator("#timed").isChecked());
  if (n === 2) await host.locator("#timed").uncheck();
  await host.fill("#nickname", "Host");
  await host.click("#roomForm button");
  await host.waitForSelector("#qr:not([hidden])");
  assert.equal(await host.evaluate(() => live.timed), n !== 2);
  assert.equal(await host.evaluate(() => live.level), 3);
  await host.locator(".learnRoom").click();
  await host.locator(".lesson4").waitFor();
  await host.getByRole("button", { name: "完成教学", exact: true }).click();
  await host.getByRole("button", { name: "返回房间", exact: true }).click();
  const href = host.url();
  assert(href.includes("?room="));
  for (let j = 1; j < n; j++) {
    const p = await open(href);
    await p.evaluate((j) => theme(j % 2), j);
    if (j === 1) await p.emulateMedia({ reducedMotion: "reduce" });
    if (j === 1) {
      await p.locator(".formLanguage").click();
      assert.equal(
        await p.locator("#code").inputValue(),
        new URL(href).searchParams.get("room"),
      );
      await p.getByRole("button", { name: "Join", exact: true }).waitFor();
    }
    tabs.push(p);
    await p.fill("#nickname", "Seat" + j);
    await p.click("#roomForm button");
    await p.waitForSelector(".lobby");
  }
  await host.waitForFunction((n) => live.players.length === n, n);
  const learner = tabs[1];
  await learner.locator(".learnRoom").click();
  // Turn over the card, then move on to the check.
  await learner.locator(".guideActions .gold").click();
  await learner.locator(".roleReveal").waitFor();
  await learner.locator(".guideActions .gold").click();
  await learner.locator(".lesson1").waitFor();
  await host
    .locator("#board .dock")
    .getByText(/^开始游戏/)
    .click();
  await Promise.all(tabs.map((p) => p.waitForSelector("#matrix")));
  await learner.locator("#pop").waitFor({ state: "hidden" });
  assert.equal(
    await learner.evaluate(() => JSON.parse(read("lesson")).step),
    1,
  );
  const waiting = tabs[1];
  await waiting.locator("#gear").click();
  await waiting.locator("[data-pref=sound]").check();
  let recovered = false;
  for (let t = 0; t < 250; t++) {
    // A screen may hold an update for a moment while a result is read and
    // then apply two at once, so a step can pass unseen. Wait until every
    // screen has settled on the host's current step.
    let g;
    for (;;) {
      g = await host.evaluate(() => live.game);
      await Promise.all(
        tabs.map((p) =>
          p.waitForFunction((s) => live?.game?.step >= s, g.step),
        ),
      );
      const steps = await Promise.all(
        tabs.map((p) => p.evaluate(() => live.game.step)),
      );
      if (steps.every((s) => s === g.step)) break;
      await wait(100);
    }
    if (t === 1) {
      assert(await waiting.locator("#pop[open] .prefs").isVisible());
      assert(await waiting.locator("[data-pref=sound]").isChecked());
      await waiting.locator("[data-pref=haptic]").check();
    }
    if (g.i === 1 && (await waiting.locator("#pop[open] .prefs").count())) {
      assert.equal(await waiting.locator("#titlebar").innerText(), "Your turn");
      await waiting.locator("#pop > .bar button").click();
      assert(!(await waiting.locator("#pop").isVisible()));
    }
    if (g.w >= 0) {
      for (const p of tabs)
        assert.equal(await p.evaluate(() => live.game.answer), g.answer);
      assert(recovered);
      for (const p of tabs) {
        await p.waitForFunction(
          () => document.querySelectorAll("details.placing").length === 5,
        );
        assert.deepEqual(
          await p.evaluate(() => live.results),
          await host.evaluate(() => live.results),
        );
        // The final reveal stays until the player taps through it.
        while (await p.locator("#verdict button").count()) {
          // The first button always moves on: through the reveal, then
          // through the titles one seat at a time.
          await p
            .locator("#verdict button")
            .first()
            .click({ timeout: 2000 })
            .catch(() => {});
          await wait(150);
        }
        if (p === host && n === 5) {
          await p.waitForSelector("#verdict", { state: "detached" });
          await p.evaluate(() => scrollTo(0, 0));
          await p.screenshot({ path: "visual/ticket.png" });
          const touch = await p.context().newCDPSession(p);
          const swipe = (type, x) =>
            touch.send("Input.dispatchTouchEvent", {
              type,
              touchPoints: x ? [{ x, y: 230 }] : [],
            });
          await swipe("touchStart", 305);
          for (let x = 290; x >= 80; x -= 15) {
            await swipe("touchMove", x);
            await wait(18);
          }
          await swipe("touchEnd");
          await p.waitForSelector(
            ".ticketIndex button:nth-child(2)[aria-pressed=true]",
          );
          await wait(350);
          await p.screenshot({ path: "visual/role.png" });
          await p.evaluate(() => {
            navigator.canShare = () => true;
            navigator.share = async ({ files }) =>
              (window.sharedFile = files[0]);
          });
          await p.locator(".ticketShare").nth(1).tap();
          assert(
            await p.evaluate(
              () =>
                window.sharedFile?.size > 1000 &&
                window.sharedFile.name === "ANMA-role.png",
            ),
          );
          await p.evaluate(() => (navigator.canShare = () => false));
        }
        await p.locator(".detailEntry").click();
        const first = p.locator("details.placing").first();
        await first.locator("summary").click();
        assert(await first.locator("p").isVisible());
        assert(
          await p.evaluate(() => document.documentElement.scrollWidth <= 390),
        );
        await p.locator(".dismissDetails").click();
        assert.equal(await p.locator(".ticketShare").count(), 3);
        for (let j = 0; j < 3; j++) {
          await p.locator(".ticketIndex button").nth(j).tap();
          await p.waitForTimeout(460);
          await p.locator(".ticketFlip canvas").nth(j).tap();
          await p.locator(".ticketShare").nth(j).tap();
          assert(
            await p.evaluate(
              (j) =>
                $("print").toDataURL() ===
                document.querySelectorAll(".ticketRail canvas")[j].toDataURL(),
              j,
            ),
          );
          await p.locator("#pop > .bar button").click();
        }
        await p.locator(".detailEntry").click();
        await p.locator(".tabs button").nth(2).click();
        await p.locator("#caseRange").waitFor();
        assert(
          await p.evaluate(
            () =>
              caseReview.events.length === live.game.mine.trace.length &&
              caseReview.events.at(-1).to === live.game.mine.k.length,
          ),
        );
        await p.locator(".caseLog summary").click();
        assert(await p.locator(".caseLog .logs").isVisible());
        await p.locator(".tabs button").nth(1).click();
        // The room leaderboard counts every seat, bots included.
        assert.equal(await p.locator("#standings .placing").count(), 5);
        if (p !== host) await p.locator(".dismissDetails").click();
      }
      for (const width of [320, 375, 430]) {
        await host.setViewportSize({ width, height: 760 });
        for (let t = 0; t < 2; t++) {
          await host.evaluate((t) => theme(t), t);
          assert(
            await host.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
          );
        }
      }
      const guest = tabs.find((p) => p !== host);
      const scores = await host.locator("#standings").innerText();
      await guest.locator(".dock .gold").click();
      await guest.locator(".guestRoom").waitFor();
      await guest.locator(".lastMatch").click();
      await guest.locator(".ticketRail").waitFor();
      assert(await guest.evaluate(() => live.players[v].ready));
      await guest.locator(".dock .gold").click();
      await guest.locator(".undoReady").click();
      await guest.locator(".ticketRail").waitFor();
      await guest.locator(".dock .gold").click();
      await guest.locator(".guestRoom").waitFor();
      await guest.reload();
      await guest.locator(".guestRoom").waitFor();
      await guest.locator("#historyBtn").click();
      await guest.locator("#pop[open]").waitFor();
      // In the waiting room the header button opens the room leaderboard.
      assert.match(
        await guest.locator("#titlebar").innerText(),
        /房间排行|Room leaderboard/,
      );
      await guest.locator("#pop > .bar button").click();
      await host.reload();
      await host.locator(".detailEntry").click();
      await host.locator(".tabs button").nth(1).click();
      assert.equal(await host.locator("#standings").innerText(), scores);
      await host.locator(".dismissDetails").click();
      await host.locator(".dock .gold").click();
      await host.locator(".guestRoom").waitFor();
      if (n > 2) {
        await host.screenshot({ path: "visual/ready.png" });
        assert(await host.locator(".dock .gold").isDisabled());
        await host.evaluate(() => sendMove("start"));
        await host.waitForFunction(() => !busy && live.game.w >= 0);
        for (const other of tabs.filter((p) => p !== host && p !== guest))
          await other.locator(".dock .gold").click();
      }
      await host.locator(".dock .gold").click();
      for (const p of tabs)
        await p.waitForFunction(
          () =>
            live.match === 2 &&
            live.game.w < 0 &&
            live.players.every((x) => !x.ready),
        );
      console.log(
        "PASSED",
        n,
        "isolated browser contexts, level",
        d,
        "rounds",
        g.r,
      );
      return;
    }
    for (const p of tabs) {
      const btn = p
        .locator("#dock button:visible")
        .filter({ hasText: /继续|Continue/ });
      assert.equal(await btn.count(), 0);
    }
    const voters = [];
    for (const p of tabs)
      if (await p.evaluate(() => live.game.phase.kind === "vote"))
        voters.push(p);
    if (voters.length) {
      const p = voters[0];
      await p
        .getByRole("button", { name: /^(合作|Cooperate)$/, exact: true })
        .click();
      if (voters.length === 2) {
        await p.waitForFunction(() => live.game.phase.kind === "locked");
        if (!recovered) {
          await p.reload();
          await p.waitForFunction(() => live?.game?.phase.kind === "locked");
          recovered = true;
        }
        await voters[1]
          .getByRole("button", { name: /^(背叛|Betray)$/, exact: true })
          .click();
      }
    } else if (!tabs[g.i]) {
      // Bots hold for a beat after a human acts. Wait for the room to move on.
      await host.waitForFunction(
        (step) => live.game.step !== step || live.game.w >= 0,
        g.step,
      );
    } else {
      const p = tabs[g.i];
      const st = await p.evaluate(() => [
        live.game.phase.kind,
        live.game.mine.k.length,
        document.body.scrollWidth,
      ]);
      assert(st[2] <= 390);
      const click = (txt) =>
        p
          .locator("#dock")
          .getByRole("button", {
            name:
              g.i === 1
                ? {
                    查验: "Check",
                    破案: "Solve",
                    等待: "Wait",
                    密谈: "Whisper",
                  }[txt]
                : txt,
            exact: true,
          })
          .click();
      if (st[0] === "draw" || st[0] === "mask") {
        if (g.r === 1 || st[0] === "mask") {
          const decision = p.locator("#checkDecision");
          const resume = p.locator("#resumeCheck button");
          const phase = await p.evaluate(() => live.game.phase);
          const original = await decision.innerText();
          assert(await decision.isVisible());
          assert(await resume.isHidden());
          await p.locator(".foldCheck").click();
          assert(await decision.isHidden());
          assert(await resume.isVisible());
          await resume.click();
          assert(await resume.isHidden());
          assert(await decision.isVisible());
          assert.equal(await decision.innerText(), original);
          assert.deepEqual(await p.evaluate(() => live.game.phase), phase);
          assert.equal(await p.evaluate(() => live.game.step), g.step);
        }
        await p.locator("#dock button").first().click();
      } else if (g.r === 2 && g.i === 0) {
        await click("密谈");
        await p.locator("#dock button").first().click();
      } else if (st[1] === 1 && g.r >= 3) {
        await click("破案");
        await p
          .locator("#dock button")
          .filter({ hasText: /提交|Submit/ })
          .click();
      } else if (st[1] === 1) await click("等待");
      else {
        await click("查验");
        if (g.r === 1) {
          await p.locator("#dock .row button").first().click();
          assert.equal(await p.evaluate(() => live.game.step), g.step);
          await click("查验");
        }
        await p.locator(".drawConfirm").click();
      }
    }
    await host.waitForFunction((s) => live.game.step > s, g.step);
  }
  throw Error("too many turns");
}
async function practice() {
  const p = await open(url);
  await p.setViewportSize({ width: 320, height: 640 });
  await p.locator("#gear").click();
  await p.locator(".skins button").nth(1).click();
  assert.equal(await p.locator(".skins .on").innerText(), "浅色");
  for (const key of ["sound", "haptic"]) {
    const control = p.locator("[data-pref=" + key + "]");
    for (const enabled of [true, false, true]) {
      await control.setChecked(enabled);
      assert(await p.locator("#pop[open] .prefs").isVisible());
      assert.equal(await control.isChecked(), enabled);
      assert.equal(p.url(), url);
    }
  }
  assert(
    await p.evaluate(
      () =>
        document.querySelector("#pop").scrollWidth <=
        document.querySelector("#pop").clientWidth,
    ),
  );
  await p.locator("#pop > .bar button").click();
  await p.locator(".practice").click();
  await p.locator("#coach").waitFor();
  // Hints are always on, so Settings carries no switch for them.
  await p.locator("#gear").click();
  assert.equal(await p.locator("#hintToggle, .resetTips").count(), 0);
  await p.locator("#pop > .bar button").click();
  await p.waitForSelector("#matrix");
  assert.equal(await p.evaluate(() => H), 1);
  await p.reload();
  await p.locator("#resume").click();
  await p.waitForSelector("#matrix");
  await p.locator("#gear").click();
  assert.equal(
    await p.locator(".feedback input[data-pref]:checked").count(),
    2,
  );
  assert.equal(await p.locator(".skins .on").innerText(), "浅色");
  await p.close();
}
try {
  const deck = await browser.newPage({
    viewport: { width: 1120, height: 840 },
  });
  deck.setDefaultTimeout(6000);
  await deck.goto(url + "?replay=cards");
  const checkCard = async (n) => {
    await deck.waitForSelector('.ticketStage[data-ticket="' + n + '"]');
    await deck.waitForTimeout(450);
    assert.equal(await deck.locator(".turned").count(), 0);
  };
  await checkCard(0);
  const box = await deck.locator(".ticketFlip canvas").first().boundingBox();
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2;
  await deck.mouse.move(x, y);
  await deck.mouse.down();
  await deck.mouse.move(x - 115, y, { steps: 12 });
  await deck.mouse.up();
  await checkCard(1);
  await deck.mouse.wheel(370, 0);
  await checkCard(2);
  await deck.locator(".deckArrow").first().click();
  await checkCard(1);
  await deck.keyboard.press("ArrowLeft");
  await checkCard(0);
  await deck.mouse.click(x, y);
  await deck.waitForSelector(".turned");
  await deck.locator(".ticketShare").first().click();
  await deck.waitForSelector("#print");
  await deck.close();
  const demo = await open(url + "?demo=a");
  await demo.waitForSelector("#dispatch strong");
  assert.match(
    await demo.locator("#dispatch strong").innerText(),
    /科尔.*苍鹰/,
  );
  await demo.locator("#dock button").nth(1).click();
  assert.equal(await demo.locator(".choices b").count(), 2);
  assert.match(await demo.locator("#remaining").innerText(), /剩 96 种/);
  // The result is a sentence with its reason; earlier results open in place
  // from a text switch, and nothing pops up.
  assert.match(
    await demo.locator("#dispatch .latest .cause").innerText(),
    /你们都选了合作|交出去|没有得到/,
  );
  assert.equal(await demo.locator("#dispatch summary").count(), 0);
  if (await demo.locator(".logMore").count()) {
    await demo.locator(".logMore").click();
    assert((await demo.locator("#dispatch .inbox.open li").count()) >= 1);
  }
  assert.equal(await demo.locator(".intelFlash").count(), 0);
  assert(
    await demo.evaluate(
      () => !live && document.documentElement.scrollWidth <= 390,
    ),
  );
  await demo.close();
  await practice();
  await Promise.all([play(5, 3), play(2, 3)]);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
