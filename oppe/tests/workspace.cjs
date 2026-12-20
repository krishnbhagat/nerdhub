const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome", headless: true });
  try {
    for (const width of [1280, 360]) {
      const context = await b.newContext({
        viewport: { width, height: width === 360 ? 800 : 900 },
        colorScheme: "light",
      });
      const p = await context.newPage();
      p.setDefaultTimeout(12000);
      const errors = [];
      p.on("console", (m) => {
        if (m.type() === "error") errors.push(m.text().slice(0, 200));
      });
      p.on("pageerror", (e) => errors.push(e.message));
      const click = (s) => p.locator(s).first().click(),
        wait = (s) => p.locator(s).first().waitFor(),
        text = (s) => p.locator(s).first().innerText();
      async function shot(id) {
        await p.evaluate(() => document.fonts.ready);
        const bounds = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
        assert.equal(bounds[0], bounds[1], id + " overflow " + bounds);
        await p.screenshot({ path: "/tmp/nh-oppe-" + id + width + ".png" });
        console.log(id, width, bounds[0]);
      }
      await p.goto("http://127.0.0.1:8123/");
      await wait(".hub-header .hub-oppe");
      await shot("hub");
      await p.emulateMedia({ colorScheme: "dark" });
      await click(".hub-oppe");
      await wait(".oppe-catalog");
      assert.equal(await p.locator(".oppe-catalog svg").count(), 7);
      assert.equal(await p.locator(".oppe-catalog .card__exam").count(), 6);
      assert.equal(await p.locator(".oppe-catalog a").count(), 1);
      assert.doesNotMatch(await text(".oppe-catalog"), /OPPE [12]/);
      await shot("catalog");
      await click(".hub-mark");
      await wait("#subjects");
      await p.goBack();
      await wait(".oppe-catalog");
      await p.reload();
      await wait(".oppe-catalog");
      await p.emulateMedia({ colorScheme: "light" });
      await click('a[href="/oppe/"]');
      await wait(".question");
      assert.equal(await text("h1"), "PDSA OPPE");
      await shot("home");
      assert.equal(await p.locator(".question").count(), 90);
      await click('nav a[href="#analysis"]');
      await wait(".distribution");
      assert.equal(await p.locator(".distribution a").count(), 9);
      assert.match(await text(".distribution"), /24 questions/);
      await shot("analysis");
      await click('a[href="#analysis/patterns"]');
      await wait('.distribution a[href^="#learn/qs-"]');
      assert.equal(await p.locator(".distribution a").count(), 52);
      await click(".distribution a");
      await wait("#prediction");
      await click('nav a[href="#learn"]');
      await wait("#lessons");
      await shot("learn");
      assert.equal(await p.locator(".lesson-card").count(), 52);
      assert.equal(await p.locator(".watch iframe").count(), 0);
      await click(".video-more");
      assert.equal(await p.locator(".watch-card").count(), 52);
      await click('[data-lang="en"]');
      assert.equal(await p.locator(".watch-card").count(), 52);
      await click(".video-more");
      await p.selectOption("#study-topic", "Sorting");
      await p.waitForURL("**/#learn/Sorting");
      await p.fill("#find-lesson", "Inversion");
      await p.locator(".watch").scrollIntoViewIfNeeded();
      await shot("watch");
      assert.equal(await p.locator(".watch-card").count(), 1);
      const video = await p.locator(".watch-links a[target]").getAttribute("href");
      await click('[data-lang="hi"]');
      assert.notEqual(await p.locator(".watch-links a[target]").getAttribute("href"), video);
      await click(".lesson-card");
      await wait("#prediction");
      await shot("lesson");
      assert.equal(await p.locator('[data-lang="hi"]').getAttribute("aria-pressed"), "true");
      await p.route("https://www.youtube-nocookie.com/**", (route) =>
        route.fulfill({ contentType: "text/html", body: "" }),
      );
      await click(".play-clip");
      await wait(".watch iframe");
      assert.match(
        await p.locator(".watch iframe").getAttribute("src"),
        /embed\/lm4WEMpc5p0\?start=0&end=456/,
      );
      await click('[data-lang="en"]');
      assert.equal(await p.locator(".watch iframe").count(), 0);
      await p.fill("#prediction", "9");
      await click("#predict");
      assert.match(await text("#result"), /Try again/);
      await p.fill("#prediction", "10");
      await click("#predict");
      assert.match(await text("#result"), /Correct/);
      await click(".lesson .action");
      await p.locator("#demo").waitFor({ state: "attached" });
      await click('#panel a[href^="#learn/"]');
      await click('.practice-line a[href$="/drills"]');
      await wait("#guess");
      await click('.toolbar a[href="#home"]');
      await p.fill("#query", "Inversion count");
      assert.equal(await p.locator(".question").count(), 1);
      await click(".question");
      await wait(".cm-content");
      await shot("solve");
      await click('#tabs button:text("Drills")');
      await p.fill("#guess", "2");
      await click("#check");
      assert.match(await text("#feedback"), /Correct/);
      if (width === 1280) {
        await click("#panel details summary");
        await p.fill("#line", (await text("#panel details pre")).trim());
        await click("#tryline");
        await wait("#output strong");
        assert.match(await text("#output"), /3\/3/);
      }
      await click('#tabs button:text("Learn")');
      await wait("#panel h2");
      await click("#panel details summary");
      await click("#demo");
      await wait("#step");
      assert.match(await text("#output"), /Worked example/);
      assert.doesNotMatch(await text(".cm-content"), /def count/);
      await click('#tabs button:text("Problem")');
      const code =
        "a = list(map(int,input().split()))\nprint(sum(x>y for i,x in enumerate(a) for y in a[i+1:]))";
      const fill = async (v) => {
        await click(".cm-content");
        await p.keyboard.press("ControlOrMeta+a");
        await p.keyboard.insertText(v);
      };
      await fill("print(1)");
      await click("#submit");
      await wait("#retry");
      await click(".toolbar a");
      await click('a[href="#retry"]');
      await click(".question");
      await wait(".cm-content");
      await fill(code);
      await click("#submit");
      await wait("#output strong");
      console.log(await text("#output"));
      assert.match(await text("#output"), /3\/3/);
      await click("#trace");
      await wait("#step");
      await click("#next");
      await shot("trace");
      await click("#pin");
      await p.reload();
      await wait(".cm-content");
      assert.match(await text(".cm-content"), /enumerate/);
      await click("#theme");
      await shot("dark");
      await click('#tabs button:text("+1 Level")');
      await click("#panel .question");
      await wait('.prompt h1:text("Weak inversions")');
      await wait(".cm-content");
      assert.equal(await text(".prompt h1"), "Weak inversions");
      await click(".toolbar a");
      await click('a[href="#mocks"]');
      await click('a[href="#brief/1"]');
      await click("#start");
      await wait("#time");
      await wait(".cm-content");
      assert.doesNotMatch(await text(".cm-content"), /enumerate/);
      await shot("mock");
      await fill(code);
      await click("#submit");
      await wait("#output strong");
      assert.match(await text("#output"), /3\/3/);
      await click('a[href="#mock/6"]');
      await p.selectOption("#choice", "6");
      await p.reload();
      await wait("#time");
      assert.equal(await p.inputValue("#choice"), "6");
      await click("#finish");
      await click("#yes");
      await wait("details");
      await shot("report");
      assert.match(await text("h1"), /20\/100/);
      await p.goto("http://127.0.0.1:8123/oppe/#home");
      await wait(".question");
      await shot("night");
      if (width === 1280) {
        const timeout = await p.evaluate(async () => {
          const { execute } = await import("./runtime.js");
          try {
            await execute("while True: pass", [""], false, () => {});
          } catch (e) {
            return e.message;
          }
        });
        assert.match(timeout, /Time limit/);
        const again = await p.evaluate(async () => {
          const { execute } = await import("./runtime.js");
          return execute("print(6*7)", [""], false, () => {});
        });
        assert.equal(again[0].output.trim(), "42");
      }
      // A second tab changes the stored draft while the first editor stays open.
      await click(".question");
      await wait(".cm-content");
      const other = await p.context().newPage();
      await other.goto(p.url());
      await other.locator(".cm-content").waitFor();
      await other.locator(".cm-content").click();
      await other.keyboard.press("ControlOrMeta+a");
      await other.keyboard.insertText("print(123456)");
      await p.waitForFunction(() => document.querySelector("#saved").textContent === "Not saved");
      await other.close();
      await fill("print(654321)");
      assert.match(await text("#warning"), /Saving is paused/);
      await p.reload();
      await wait(".cm-content");
      assert.match(await text(".cm-content"), /print\(123456\)/);
      console.log("errors", errors);
      assert.deepEqual(errors, []);
      await context.close();
    }
  } finally {
    await b.close();
  }
})();
