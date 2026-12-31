function parseAdsbLolRetryAfter(value, now = Date.now(), responseDate) {
  if (typeof value !== "string" || value.trim() === "") return undefined;
  const seconds = Number(value);
  if (Number.isFinite(seconds)) return seconds >= 0 ? seconds * 1000 : undefined;
  const timestamp = Date.parse(value);
  const serverTimestamp = Date.parse(responseDate);
  const reference = Number.isNaN(serverTimestamp) ? now : serverTimestamp;
  return Number.isNaN(timestamp) ? undefined : Math.max(0, timestamp - reference);
}
export default parseAdsbLolRetryAfter;
