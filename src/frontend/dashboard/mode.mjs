function setDashboardRadarMode(document, mode) {
  document.querySelector("[data-metar]").setAttribute("data-radar-mode", mode);
}
export default setDashboardRadarMode;
