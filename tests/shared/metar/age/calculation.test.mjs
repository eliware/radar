import { expect, test } from "@jest/globals";
import { default as getMetarAgeMinutes } from "../../../../src/shared/metar/age/calculation.mjs";

test("calculates METAR age for valid observations", () => {
  const now = new Date("2026-10-13T18:00:00Z");
  expect(getMetarAgeMinutes("13 17:00Z", now)).toBe(60);
  expect(getMetarAgeMinutes("13 16:59Z", now)).toBe(61);
  expect(getMetarAgeMinutes("invalid", now)).toBeNull();
});

test("clamps future observations to zero age", () => {
  expect(getMetarAgeMinutes("13 23:00Z", new Date("2026-10-13T18:00:00Z"))).toBe(0);
  expect(getMetarAgeMinutes("01 00:00Z")).toEqual(expect.any(Number));
});
