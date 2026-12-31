import { default as placementCost } from "./placement-cost.mjs";

function selectAircraftTagPlacement(
  candidates,
  width,
  height,
  viewportWidth,
  viewportHeight,
  placed,
) {
  return candidates.reduce(
    (best, candidate) => {
      const cost = placementCost(candidate, width, height, viewportWidth, viewportHeight, placed);
      return cost < best.cost ? { x: candidate.x, y: candidate.y, cost } : best;
    },
    { x: candidates[0].x, y: candidates[0].y, cost: Infinity },
  );
}
export default selectAircraftTagPlacement;
