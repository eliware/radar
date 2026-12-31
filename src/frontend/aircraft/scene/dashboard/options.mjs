function createAircraftSceneDashboardOptions(options) {
  return {
    THREE: options.THREE,
    camera: options.camera,
    controls: options.controls,
    container: options.container,
    elevationFeet: options.elevationFeet,
    targets: options.targets,
    trails: options.trails,
    receiveTimes: options.receiveTimes,
    windowRef: options.windowRef,
    radarCamera: options.radarCamera,
    renderer: options.renderer,
    scene: options.scene,
    overlay: options.overlay,
    location: options.location,
    defaultRangeNm: options.defaultRangeNm,
    isConnected: options.isConnected,
    isAutoZoom: options.isAutoZoom,
    layers: options.layers,
    water: options.water,
  };
}
export default createAircraftSceneDashboardOptions;
