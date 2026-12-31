import { expect, jest, test } from "@jest/globals";
import { default as fetchMetarReports } from "../../../src/backend/metar/fetch.mjs";

test("fetches configured stations", async () => {
  const reports = [{ id: "KLEW", metar: "METAR ONE" }];
  const fetchData = jest.fn(async () => ({ ok: true, json: async () => reports }));
  expect(await fetchMetarReports(["KLEW"], fetchData)).toEqual(reports);
  expect(fetchData).toHaveBeenCalledWith("https://metar.vatsim.net/KLEW?format=json");
});

test("rejects failed HTTP responses", async () => {
  await expect(
    fetchMetarReports(["KLEW"], async () => ({ ok: false, status: 503 })),
  ).rejects.toThrow("request failed: 503");
});

test("uses the global fetch function by default", async () => {
  const originalFetch = globalThis.fetch;
  const fetchMock = jest.fn(async () => ({ ok: true, json: async () => [] }));
  globalThis.fetch = fetchMock;
  try {
    await fetchMetarReports(["KPWM"]);
    expect(fetchMock).toHaveBeenCalledWith("https://metar.vatsim.net/KPWM?format=json");
  } finally {
    globalThis.fetch = originalFetch;
  }
});
