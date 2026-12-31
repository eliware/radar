import { expect, jest, test } from "@jest/globals";
import { default as withScreenshotPageLifecycle } from "../../../../../src/frontend/responsive/screenshot/page/lifecycle.mjs";

test("closes the page after a successful operation", async () => {
  const page = { close: jest.fn() };
  await expect(withScreenshotPageLifecycle(page, async () => "captured")).resolves.toBe("captured");
  expect(page.close).toHaveBeenCalledTimes(1);
});

test("closes the page after an operation fails", async () => {
  const page = { close: jest.fn() };
  await expect(
    withScreenshotPageLifecycle(page, async () => {
      throw new Error("capture failed");
    }),
  ).rejects.toThrow("capture failed");
  expect(page.close).toHaveBeenCalledTimes(1);
});
