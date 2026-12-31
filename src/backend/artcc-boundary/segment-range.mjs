function segmentIntersectsRange(start, end, minRangeNm, maxRangeNm) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  const ratio = lengthSquared
    ? Math.max(0, Math.min(1, -(start.x * dx + start.y * dy) / lengthSquared))
    : 0;
  const nearest = Math.hypot(start.x + ratio * dx, start.y + ratio * dy);
  const farthest = Math.max(Math.hypot(start.x, start.y), Math.hypot(end.x, end.y));
  return nearest <= maxRangeNm && farthest >= minRangeNm;
}
export default segmentIntersectsRange;
