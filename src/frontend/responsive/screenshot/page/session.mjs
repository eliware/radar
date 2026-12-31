import { default as prepareScreenshotPage } from "./setup.mjs";
import { default as waitForScreenshotPageReadiness } from "./readiness.mjs";
import { default as waitForScreenshotReadiness } from "./wait.mjs";
import { default as withScreenshotPageLifecycle } from "./lifecycle.mjs";

function createScreenshotPageSession(browser) {
  async function capturePage(baseUrl, viewport, delayMs, onPageError, capture) {
    const page = await browser.newPage();
    page.on("pageerror", onPageError);
    return withScreenshotPageLifecycle(page, async () => {
      await prepareScreenshotPage(page, baseUrl, viewport);
      await waitForScreenshotPageReadiness(page);
      await waitForScreenshotReadiness(delayMs);
      return await capture(page);
    });
  }

  return { capturePage };
}
export default createScreenshotPageSession;
