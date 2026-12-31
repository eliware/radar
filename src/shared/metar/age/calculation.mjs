import { default as selectMetarObservationDate } from "../observation-date.mjs";
import { default as parseMetarObservation } from "./observation.mjs";

function getMetarAgeMinutes(observed, now = new Date()) {
  const observation = parseMetarObservation(observed);
  if (!observation) return null;
  const date = selectMetarObservationDate(observation.day, now);
  date.setUTCHours(observation.hour, observation.minute);
  let stamp = date.getTime();
  if (stamp > now.getTime()) stamp = now.getTime();
  return Math.max(0, Math.floor((now.getTime() - stamp) / 60000));
}
export default getMetarAgeMinutes;
