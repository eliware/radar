import { expect, jest, test } from "@jest/globals";
import { default as createAircraftSceneDashboardOptions } from "../../../../../src/frontend/aircraft/scene/dashboard/options.mjs";

test("composes dashboard options from scene resources", () => {
  const options = {
    THREE: {},
    camera: {},
    controls: {},
    container: {},
    elevationFeet: 300,
    targets: {},
    trails: {},
    receiveTimes: {},
    windowRef: {},
    radarCamera: {},
    renderer: {},
    scene: {},
    overlay: {},
    location: { latitude: 43, longitude: -70 },
    defaultRangeNm: 25,
    isConnected: jest.fn(),
    isAutoZoom: jest.fn(),
    layers: {},
    water: {},
  };
  expect(createAircraftSceneDashboardOptions(options)).toEqual(options);
});
