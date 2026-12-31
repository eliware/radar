function parseMetarObservation(observed) {
  const match = String(observed ?? "").match(/^(\d{1,2}) (\d{2}):(\d{2})Z$/);
  if (!match) return null;
  const [, day, hour, minute] = match;
  const observation = { day: Number(day), hour: Number(hour), minute: Number(minute) };
  if (
    observation.day < 1 ||
    observation.day > 31 ||
    observation.hour > 23 ||
    observation.minute > 59
  )
    return null;
  return observation;
}
export default parseMetarObservation;
