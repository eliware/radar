import { default as parseMetarFetchResponse } from "./response.mjs";

const API_ROOT = "https://metar.vatsim.net/";

async function fetchMetarReports(stations, fetchData = fetch) {
  const response = await fetchData(`${API_ROOT}${stations.join(",")}?format=json`);
  if (!response.ok) throw new Error(`VATSIM METAR request failed: ${response.status}`);
  return parseMetarFetchResponse(stations, response);
}
export default fetchMetarReports;
