import { expect, jest, test } from "@jest/globals";
import { default as createAirspaceVolumes } from "../../../src/frontend/create/airspace-volumes.mjs";

test("adds a bounded airspace shell once and disposes it", () => {
  class Geometry {
    setAttribute = jest.fn();
    dispose = jest.fn();
  }
  class Lines {
    constructor(geometry) {
      this.geometry = geometry;
    }
  }
  class Material {
    dispose = jest.fn();
  }
  const THREE = {
    BufferGeometry: Geometry,
    Float32BufferAttribute: class {
      constructor(values, size) {
        this.values = values;
        this.size = size;
      }
    },
    LineSegments: Lines,
    LineBasicMaterial: Material,
  };
  const scene = { add: jest.fn(), remove: jest.fn() };
  const volumes = createAirspaceVolumes(THREE, scene, { latitude: 43, longitude: -70 }, 300);
  const airport = { faaId: "PWM", latitude: 43, longitude: -70, classC: "Y" };
  const elevatedAirport = { ...airport, faaId: "BGR", classD: "Y", elevationFeet: 351 };
  volumes.update([airport, airport, elevatedAirport]);
  expect(scene.add).toHaveBeenCalledTimes(2);
  const shape = scene.add.mock.calls[0][0];
  volumes.setVisible(false);
  expect(shape.visible).toBe(false);
  volumes.setVisible({ airportsVisible: false });
  expect(shape.visible).toBe(false);
  volumes.setVisible(true);
  expect(shape.visible).toBe(true);
  volumes.update([elevatedAirport]);
  expect(shape.visible).toBe(false);
  expect(shape.geometry.dispose).toHaveBeenCalledTimes(1);
  expect(scene.remove).toHaveBeenCalledWith(shape);
  expect(scene.add.mock.calls[1][0].visible).toBe(true);
  volumes.dispose();
  expect(scene.remove).toHaveBeenCalledTimes(2);
});

test("removes shapes that leave the current airport set", () => {
  class Geometry {
    setAttribute = jest.fn();
    dispose = jest.fn();
  }
  class Lines {
    constructor(geometry) {
      this.geometry = geometry;
    }
  }
  const THREE = {
    BufferGeometry: Geometry,
    Float32BufferAttribute: class {},
    LineSegments: Lines,
    LineBasicMaterial: class {
      dispose() {}
    },
  };
  const scene = { add: jest.fn(), remove: jest.fn() };
  const volumes = createAirspaceVolumes(THREE, scene, { latitude: 43, longitude: -70 }, 0);
  volumes.update([{ faaId: "PWM", latitude: 43, longitude: -70, classD: "Y" }]);
  const shape = scene.add.mock.calls[0][0];
  volumes.update([]);
  expect(scene.remove).toHaveBeenCalledWith(shape);
  expect(shape.geometry.dispose).toHaveBeenCalledTimes(1);
  volumes.dispose();
});

test("skips airports without airspace flags or usable positions", () => {
  class Geometry {
    setAttribute = jest.fn();
  }
  class Material {}
  const THREE = {
    BufferGeometry: Geometry,
    Float32BufferAttribute: class {},
    LineSegments: class {},
    LineBasicMaterial: Material,
  };
  const scene = { add: jest.fn(), remove: jest.fn() };
  const volumes = createAirspaceVolumes(THREE, scene, { latitude: 43, longitude: -70 }, 300);

  volumes.update([
    { faaId: "NONE", latitude: 43, longitude: -70 },
    { faaId: "INVALID", latitude: Number.NaN, longitude: -70, classD: "Y" },
  ]);
  volumes.dispose();

  expect(scene.add).not.toHaveBeenCalled();
  expect(scene.remove).not.toHaveBeenCalled();
});

test("rebuilds cached geometry when an airport record changes", () => {
  class Geometry {
    setAttribute = jest.fn((_, attribute) => {
      this.vertices = attribute.values;
    });
    dispose = jest.fn();
  }
  class Lines {
    constructor(geometry) {
      this.geometry = geometry;
    }
  }
  const THREE = {
    BufferGeometry: Geometry,
    Float32BufferAttribute: class {
      constructor(values) {
        this.values = values;
      }
    },
    LineSegments: Lines,
    LineBasicMaterial: class {
      dispose() {}
    },
  };
  const scene = { add: jest.fn(), remove: jest.fn() };
  const volumes = createAirspaceVolumes(THREE, scene, { latitude: 43, longitude: -70 }, 0);
  const airport = { faaId: "PWM", latitude: 43, longitude: -70, elevationFeet: 100, classC: "Y" };
  volumes.update([airport]);
  const previous = scene.add.mock.calls[0][0];
  volumes.update([{ ...airport, elevationFeet: 500, classC: undefined, classD: "Y" }]);
  const updated = scene.add.mock.calls[1][0];
  expect(scene.remove).toHaveBeenCalledWith(previous);
  expect(previous.geometry.dispose).toHaveBeenCalled();
  expect(updated.geometry.vertices).not.toEqual(previous.geometry.vertices);
  volumes.dispose();
});
