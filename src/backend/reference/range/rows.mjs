function rowsWithinBounds(statement, location, maxRangeNm) {
  const latitudeDelta = maxRangeNm / 60;
  const longitudeDelta =
    maxRangeNm / (60 * Math.max(0.01, Math.cos((location.latitude * Math.PI) / 180)));
  const south = Math.max(-90, location.latitude - latitudeDelta);
  const north = Math.min(90, location.latitude + latitudeDelta);
  if (longitudeDelta >= 180) return statement.all(south, north, -180, 180);
  const west = location.longitude - longitudeDelta;
  const east = location.longitude + longitudeDelta;
  if (west < -180) {
    return [
      ...statement.all(south, north, -180, east),
      ...statement.all(south, north, west + 360, 180),
    ];
  }
  if (east > 180) {
    return [
      ...statement.all(south, north, west, 180),
      ...statement.all(south, north, -180, east - 360),
    ];
  }
  return statement.all(south, north, west, east);
}
export default rowsWithinBounds;
