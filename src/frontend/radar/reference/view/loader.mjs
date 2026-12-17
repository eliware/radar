import { MAX_RADAR_RANGE } from "../../range.mjs";

const RANGE_STEP_NM = 25;

function createRadarReferenceViewLoader(session, scheduler) {
  let lastKey = "";
  return {
    destroy() {
      scheduler.destroy();
      session.destroy();
    },
    load(view) {
      const bounds = view && typeof view === "object" ? view : null;
      if (!bounds) {
        lastKey = "";
        return session.clear();
      }
      const minimum = Math.min(MAX_RADAR_RANGE, Math.max(0, bounds.minRangeNm ?? 0));
      const maximum = Math.min(MAX_RADAR_RANGE, bounds.maxRangeNm ?? 0);
      const key = [bounds.minX, bounds.maxX, bounds.minZ, bounds.maxZ, minimum, maximum]
        .map((value) => Math.round(value * 2) / 2)
        .join(":");
      if (key === lastKey) return;
      lastKey = key;
      session.setBounds(bounds);
      if (maximum <= minimum) return session.clear();
      if (scheduler.loadedThrough) session.applyLatest();
      const target = Math.min(MAX_RADAR_RANGE, Math.ceil(maximum / RANGE_STEP_NM) * RANGE_STEP_NM);
      if (target <= scheduler.loadedThrough) return;
      scheduler.request(target);
    },
  };
}
export default createRadarReferenceViewLoader;
