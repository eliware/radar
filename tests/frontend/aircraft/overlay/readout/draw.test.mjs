import { expect, jest, test } from "@jest/globals";
import { default as drawCameraReadoutRows } from "../../../../../src/frontend/aircraft/overlay/readout/draw.mjs";

test("draws rows using the radar monospace font", () => {
  const context = { save: jest.fn(), restore: jest.fn(), fillText: jest.fn() };
  drawCameraReadoutRows(context, [
    { value: "43.0167°", label: "LAT", valueX: 352, labelX: 360, y: 30 },
    { value: "-69.9772°", label: "LON", valueX: 352, labelX: 360, y: 46 },
  ]);
  expect(context.font).toBe('12px Consolas, "Courier New", monospace');
  expect(context.fillStyle).toBe("#00a832");
  expect(context.fillText).toHaveBeenNthCalledWith(1, "43.0167°", 352, 30);
  expect(context.fillText).toHaveBeenNthCalledWith(2, "LAT", 360, 30);
  expect(context.fillText).toHaveBeenNthCalledWith(3, "-69.9772°", 352, 46);
  expect(context.fillText).toHaveBeenNthCalledWith(4, "LON", 360, 46);
  expect(context.save).toHaveBeenCalled();
  expect(context.restore).toHaveBeenCalled();
});
