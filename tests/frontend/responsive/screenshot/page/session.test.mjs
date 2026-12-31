import { afterEach, expect, jest, test } from "@jest/globals";
import { default as createScreenshotPageSession } from "../../../../../src/frontend/responsive/screenshot/page/session.mjs";

afterEach(() => delete globalThis.document);

function createPage() {
  return {
    on: jest.fn(),
    setViewport: jest.fn(),
    goto: jest.fn(),
    waitForSelector: jest.fn(),
    evaluate: jest.fn((callback) => {
      globalThis.document = { fonts: { ready: Promise.resolve() } };
      return callback();
    }),
    close: jest.fn(),
  };
}

test("sets up a new page, waits for readiness, and captures it", async () => {
  const page = createPage();
  const browser = { newPage: jest.fn().mockResolvedValue(page) };
  const session = createScreenshotPageSession(browser);
  const onPageError = jest.fn();
  const capture = jest.fn(() => "captured");

  await expect(
    session.capturePage("http://127.0.0.1:3070", { width: 1000 }, 0, onPageError, capture),
  ).resolves.toBe("captured");
  expect(page.on).toHaveBeenCalledWith("pageerror", onPageError);
  expect(page.setViewport).toHaveBeenCalledTimes(1);
  expect(page.goto).toHaveBeenCalledTimes(1);
  expect(page.waitForSelector).toHaveBeenCalledWith("[data-scene] canvas", { timeout: 30000 });
  expect(page.evaluate).toHaveBeenCalledTimes(1);
  expect(capture).toHaveBeenCalledWith(page);
});
