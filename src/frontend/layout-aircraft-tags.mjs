import { default as measureAircraftTag } from "./aircraft/tag/measure.mjs";
import { default as selectAircraftTagPlacement } from "./aircraft/tag/choose-position.mjs";

function layoutAircraftTags(context, aircraft, fontSize, viewportWidth, viewportHeight) {
  const sorted = [...aircraft].sort((a, b) => a.y - b.y || a.x - b.x);
  const placed = [];
  for (const item of sorted) {
    const { width, height, candidates } = measureAircraftTag(context, item, fontSize);
    const rect = selectAircraftTagPlacement(
      candidates,
      width,
      height,
      viewportWidth,
      viewportHeight,
      placed,
    );
    placed.push({ ...rect, width, height, item });
  }
  return placed;
}
export default layoutAircraftTags;
