function applyAdsbLolRouteResult(aircraft, icao, result, onRouteUpdate = () => {}) {
  const current = aircraft.get(icao);
  if (!current) return;
  aircraft.set(icao, { ...current, ...result });
  onRouteUpdate();
}
export default applyAdsbLolRouteResult;
