import { expect, jest, test } from "@jest/globals";
import { default as loadDashboardReferences } from "../../../src/frontend/dashboard/references.mjs";

test("loads viewport references and subscribes to view changes", async () => {
  const bounds = { minX: -5, maxX: 5, minZ: -5, maxZ: 5, minRangeNm: 0, maxRangeNm: 20 };
  let onViewChange;
  const detachReference = jest.fn();
  const scene = Object.fromEntries(
    [
      "updateAirports",
      "updateNavaids",
      "updateBoundaries",
      "updateIls",
      "updateProcedures",
      "updateAirways",
    ].map((method) => [method, jest.fn()]),
  );
  Object.assign(scene, {
    getViewportBounds: jest.fn(() => bounds),
    onViewChange: jest.fn((callback) => ((onViewChange = callback), detachReference)),
  });
  const fetchData = jest.fn().mockResolvedValue({ ok: true, json: async () => [] });
  const detach = loadDashboardReferences(fetchData, scene, {});
  expect(detach).toEqual(expect.any(Function));
  expect(fetchData).toHaveBeenCalledTimes(6);
  onViewChange();
  expect(scene.getViewportBounds).toHaveBeenCalledTimes(2);
  detach();
  expect(detachReference).toHaveBeenCalledTimes(1);
});

test("skips references when the scene lacks reference methods", () => {
  const detach = loadDashboardReferences(jest.fn(), {}, {});
  expect(detach()).toBeUndefined();
});

test("uses a no-op detach callback when the scene subscription has none", () => {
  const scene = Object.fromEntries(
    [
      "updateAirports",
      "updateNavaids",
      "updateBoundaries",
      "updateIls",
      "updateProcedures",
      "updateAirways",
    ].map((method) => [method, jest.fn()]),
  );
  Object.assign(scene, {
    getViewportBounds: jest.fn(() => null),
    onViewChange: jest.fn(),
  });
  const detach = loadDashboardReferences(jest.fn(), scene, {});
  expect(detach).toEqual(expect.any(Function));
  detach();
});
