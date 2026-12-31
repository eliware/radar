import { expect, test } from "@jest/globals";
import { default as parseMetarObservation } from "../../../../src/shared/metar/age/observation.mjs";

test("parses the observation day and time", () => {
  expect(parseMetarObservation("13 17:05Z")).toEqual({ day: 13, hour: 17, minute: 5 });
});

test.each(["bad", "99 12:00Z", "13 24:00Z", "13 12:60Z", null])(
  "rejects invalid observation %s",
  (observed) => {
    expect(parseMetarObservation(observed)).toBeNull();
  },
);
