import { expect, test } from "@jest/globals";
import { default as parseMetarFetchResponse } from "../../../src/backend/metar/response.mjs";

test("filters unrelated and invalid reports for configured stations", async () => {
  const reports = [
    { id: "KLEW", metar: "METAR ONE" },
    { id: "KPWM", metar: "METAR TWO" },
    { id: "KXXX", metar: "OTHER" },
    { id: "KBXM", metar: null },
  ];
  await expect(
    parseMetarFetchResponse(["KLEW", "KPWM", "KBXM"], { json: async () => reports }),
  ).resolves.toEqual(reports.slice(0, 2));
});

test("rejects invalid response data", async () => {
  await expect(parseMetarFetchResponse(["KLEW"], { json: async () => ({}) })).rejects.toThrow(
    "response must be an array",
  );
});
