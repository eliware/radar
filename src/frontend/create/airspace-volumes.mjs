import { default as projectAircraftPosition } from "../aircraft/space-position.mjs";
import { default as airportAirspaceBands } from "../airport-airspace/bands.mjs";
import { default as airportAirspaceEdges } from "../airport-airspace/edges.mjs";
import { default as createAirspaceVertices } from "./airspace/geometry.mjs";

const AIRSPACE_COLOR = 0x777777;

function createAirspaceVolumes(THREE, scene, location, homeElevationFeet) {
  const shapes = new Map();
  let material;
  let visible = true;
  let visibleIds = new Set();
  function update(airports) {
    visibleIds = new Set();
    for (const airport of airports) {
      const id = airport.faaId;
      visibleIds.add(id);
      const bands = airportAirspaceBands(airport);
      const position = projectAircraftPosition(airport, location, 0);
      const airportElevationFeet = Number.isFinite(airport.elevationFeet)
        ? airport.elevationFeet
        : 0;
      const signature = JSON.stringify([
        airport.latitude,
        airport.longitude,
        airportElevationFeet,
        bands,
      ]);
      const existing = shapes.get(id);
      if (existing?.signature === signature) continue;
      if (existing) removeShape(id, existing);
      if (!bands.length || !position) continue;
      material ??= new THREE.LineBasicMaterial({
        color: AIRSPACE_COLOR,
        transparent: true,
        opacity: 0.5,
      });
      const edges = airportAirspaceEdges(bands, airportElevationFeet);
      const vertices = createAirspaceVertices(edges, position, homeElevationFeet);
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
      const lines = new THREE.LineSegments(geometry, material);
      lines.visible = visible;
      scene.add(lines);
      shapes.set(id, { lines, signature });
    }
    for (const [id, shape] of shapes) {
      if (!visibleIds.has(id)) removeShape(id, shape);
      else shape.lines.visible = visible;
    }
  }
  function setVisible(value) {
    visible = Boolean(typeof value === "object" ? value.airportsVisible : value);
    for (const [id, shape] of shapes) shape.lines.visible = visible && visibleIds.has(id);
  }
  function removeShape(id, shape) {
    shape.lines.visible = false;
    scene.remove(shape.lines);
    shape.lines.geometry.dispose();
    shapes.delete(id);
  }
  function dispose() {
    for (const [id, shape] of shapes) removeShape(id, shape);
    shapes.clear();
    material?.dispose();
  }
  return { update, setVisible, dispose };
}
export default createAirspaceVolumes;
