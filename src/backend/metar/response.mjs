async function parseMetarFetchResponse(stations, response) {
  const reports = await response.json();
  if (!Array.isArray(reports)) throw new Error("VATSIM METAR response must be an array.");
  return reports.filter(
    (report) => stations.includes(report.id) && typeof report.metar === "string",
  );
}
export default parseMetarFetchResponse;
