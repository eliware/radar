import { expect, test } from "@jest/globals";
import { default as setAirwayLabelFont } from "../../../../src/frontend/draw/airway/labels.mjs";

test("sets the airway label font for narrow and wide canvases", () => {
  const narrow = { canvas: { clientWidth: 500 } };
  const wide = { canvas: { clientWidth: 800 } };
  setAirwayLabelFont(narrow);
  setAirwayLabelFont(wide);
  expect(narrow.font).toBe('9px Consolas, "Courier New", monospace');
  expect(wide.font).toBe('10px Consolas, "Courier New", monospace');
});
