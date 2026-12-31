import { default as distanceNauticalMiles } from "../../shared/distance-nautical-miles.mjs";

function createAirwayPoint(row, location) {
  if (!Number.isFinite(row.latitude) || !Number.isFinite(row.longitude)) return null;
  const cosine = Math.cos((location.latitude * Math.PI) / 180);
  const x = (row.longitude - location.longitude) * 60 * cosine;
  const z = -(row.latitude - location.latitude) * 60;
  return {
    fix: row.fix,
    latitude: row.latitude,
    longitude: row.longitude,
    x,
    z,
    rangeNm: distanceNauticalMiles(location, row),
  };
}
export default createAirwayPoint;
