import { expect, jest, test } from "@jest/globals";
import { default as setDashboardRadarMode } from "../../../src/frontend/dashboard/mode.mjs";

test("sets the radar mode on the METAR display", () => {
  const metar = { setAttribute: jest.fn() };
  setDashboardRadarMode({ querySelector: jest.fn(() => metar) }, "2D");
  expect(metar.setAttribute).toHaveBeenCalledWith("data-radar-mode", "2D");
});
