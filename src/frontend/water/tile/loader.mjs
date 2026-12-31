import { default as decodeWaterTile } from "./decoder.mjs";
import { default as createWaterTileRequest } from "./request.mjs";

function createWaterTileLoader(fetchRef, decode = decodeWaterTile) {
  const request = createWaterTileRequest(fetchRef);

  function load(tileJson, tile, isRequested) {
    return request.load(tileJson, tile, isRequested).then((buffer) => {
      if (buffer === null) return null;
      return decode(buffer, tile);
    });
  }

  return { load, retain: request.retain };
}
export default createWaterTileLoader;
