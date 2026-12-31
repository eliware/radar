import { expect, test } from "@jest/globals";
import { default as createAirwayPoint } from "../../../src/backend/airway/point.mjs";

test("projects a fix around home and calculates its nautical-mile range", () => {
  const location = { latitude: 0, longitude: 0 };
  const point = createAirwayPoint({ fix: "EAST", latitude: 0, longitude: 0.5 }, location);
  expect(point).toMatchObject({
    fix: "EAST",
    latitude: 0,
    longitude: 0.5,
    x: expect.closeTo(30),
    z: expect.closeTo(0),
  });
  expect(point.rangeNm).toBeCloseTo(30.02, 2);
});

test("rejects fixes with invalid coordinates", () => {
  expect(
    createAirwayPoint(
      { fix: "BAD", latitude: Number.NaN, longitude: 0 },
      { latitude: 0, longitude: 0 },
    ),
  ).toBeNull();
});
