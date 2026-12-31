import { expect, test } from "@jest/globals";
import { default as selectAircraftTagPlacement } from "../../../../src/frontend/aircraft/tag/choose-position.mjs";

test("selects the lowest cost candidate from measured tag positions", () => {
  const placed = [{ x: 20, y: 20, width: 10, height: 10 }];
  expect(
    selectAircraftTagPlacement(
      [
        { x: 20, y: 20 },
        { x: 80, y: 80 },
      ],
      10,
      10,
      100,
      100,
      placed,
    ),
  ).toEqual({ x: 80, y: 80, cost: 0 });
});
