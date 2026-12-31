import { expect, jest, test } from "@jest/globals";
import { default as createWaterTileLoader } from "../../../../src/frontend/water/tile/loader.mjs";

const tile = { key: "1/2/3", z: 1, x: 2, y: 3 };
const tileJson = { tiles: ["https://tiles/{z}/{x}/{y}"] };

test("loads a tile buffer and decodes it with its tile coordinates", async () => {
  const buffer = new ArrayBuffer(8);
  const fetchRef = jest.fn(async () => ({ ok: true, arrayBuffer: async () => buffer }));
  const decode = jest.fn(() => [{ id: "water-path" }]);
  const loader = createWaterTileLoader(fetchRef, decode);
  await expect(loader.load(tileJson, tile, () => true)).resolves.toEqual([{ id: "water-path" }]);
  expect(decode).toHaveBeenCalledWith(buffer, tile);
});

test("returns null when the request fails or becomes obsolete", async () => {
  const loader = createWaterTileLoader(
    jest.fn(async () => ({ ok: false })),
    jest.fn(),
  );
  await expect(loader.load(tileJson, tile, () => true)).resolves.toBeNull();
});
