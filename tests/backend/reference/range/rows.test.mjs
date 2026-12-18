import { expect, jest, test } from "@jest/globals";
import { default as rowsWithinBounds } from "../../../../src/backend/reference/range/rows.mjs";

test("queries a bounded range and clamps latitude and longitude", () => {
  const statement = { all: jest.fn(() => []) };
  expect(rowsWithinBounds(statement, { latitude: 90, longitude: 180 }, 300)).toEqual([]);
  expect(statement.all).toHaveBeenCalledWith(85, 90, -180, 180);
});

test("queries both sides of the date line", () => {
  const statement = { all: jest.fn((...bounds) => [bounds]) };
  expect(rowsWithinBounds(statement, { latitude: 0, longitude: -179 }, 120)).toEqual([
    [-2, 2, -180, -177],
    [-2, 2, 179, 180],
  ]);
  expect(rowsWithinBounds(statement, { latitude: 0, longitude: 179 }, 120)).toEqual([
    [-2, 2, 177, 180],
    [-2, 2, -180, -179],
  ]);
  expect(rowsWithinBounds(statement, { latitude: 0, longitude: 0 }, 120)).toEqual([[-2, 2, -2, 2]]);
});
