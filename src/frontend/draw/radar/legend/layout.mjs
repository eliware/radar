import { default as radarLegendEntries } from "./entries.mjs";

function radarLegendLayout(width, height, topInset = 0) {
  const columns = width >= 640 ? 2 : 1;
  const rows = Math.ceil(radarLegendEntries.length / columns);
  const firstY = 24 + topInset;
  const rowHeight = columns === 1 && height < 400 ? 14 : 16;
  return radarLegendEntries.map((entry, index) => {
    const column = Math.floor(index / rows);
    const row = index % rows;
    return { entry, x: 12 + column * 112, y: firstY + row * rowHeight };
  });
}
export default radarLegendLayout;
