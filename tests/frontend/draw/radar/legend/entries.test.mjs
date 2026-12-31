import { expect, test } from "@jest/globals";
import { default as radarLegendEntries } from "../../../../../src/frontend/draw/radar/legend/entries.mjs";

test("defines the radar legend entries and their keyboard shortcuts", () => {
  expect(radarLegendEntries).toHaveLength(18);
  expect(radarLegendEntries[8]).toEqual(["dash", "B BASE", "extension", "baseLegsVisible", "b"]);
  expect(radarLegendEntries[9]).toEqual(["dash", "I ILS", "ils", "ilsVisible", "i"]);
  expect(radarLegendEntries.filter((entry) => entry[4]).map((entry) => entry[4])).toEqual([
    "l",
    "a",
    "n",
    "r",
    "e",
    "b",
    "i",
    "s",
    "s",
    "q",
    "j",
    "v",
    "w",
    "m",
    "f",
  ]);
});
