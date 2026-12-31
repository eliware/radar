import { default as createWaterTileLoader } from "./loader.mjs";
import { default as createWaterTileStore } from "./store.mjs";

function createWaterTileCache(fetchRef) {
  const cache = createWaterTileStore();
  const loader = createWaterTileLoader(fetchRef);

  function retain(keys) {
    loader.retain(keys);
  }

  function load(tileJson, tile, isRequested) {
    if (cache.has(tile.key)) return Promise.resolve(true);
    return loader.load(tileJson, tile, isRequested).then((paths) => {
      if (paths === null) return false;
      cache.set(tile.key, paths);
      return true;
    });
  }

  function pathsFor(tiles) {
    return cache.pathsFor(tiles);
  }

  return { load, retain, pathsFor };
}
export default createWaterTileCache;
