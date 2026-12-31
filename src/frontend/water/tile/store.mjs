function createWaterTileStore(maxEntries = 96) {
  const entries = new Map();

  function set(key, paths) {
    entries.delete(key);
    entries.set(key, paths);
    if (entries.size > maxEntries) entries.delete(entries.keys().next().value);
  }

  function get(key) {
    if (!entries.has(key)) return undefined;
    const paths = entries.get(key);
    entries.delete(key);
    entries.set(key, paths);
    return paths;
  }

  function pathsFor(tiles) {
    return tiles.flatMap((tile) => get(tile.key) ?? []);
  }

  return {
    has: (key) => get(key) !== undefined,
    get,
    set,
    pathsFor,
    get size() {
      return entries.size;
    },
  };
}
export default createWaterTileStore;
