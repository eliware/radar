import { expect, test } from "@jest/globals";
import { default as segmentIntersectsRange } from "../../../src/backend/artcc-boundary/segment-range.mjs";

test("detects a segment that crosses a distance band", () => {
  expect(segmentIntersectsRange({ x: -30, y: 0 }, { x: 30, y: 0 }, 20, 40)).toBe(true);
});

test("rejects segments outside a band and handles repeated vertices", () => {
  expect(segmentIntersectsRange({ x: 40, y: 0 }, { x: 50, y: 0 }, 0, 30)).toBe(false);
  expect(segmentIntersectsRange({ x: 10, y: 0 }, { x: 10, y: 0 }, 0, 20)).toBe(true);
});
