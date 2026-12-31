import { default as createAirwayPoint } from "./point.mjs";

function buildAirways(rows, location) {
  const groups = new Map();
  for (const row of rows) {
    const key = `${row.name}:${row.location}:${row.regulatory}`;
    const point = createAirwayPoint(row, location);
    const group = groups.get(key) ?? { paths: [], current: null, previous: null };
    if (!point) flush(group);
    else if (
      !group.current ||
      group.previous?.nextFix !== row.fix ||
      group.previous.sequence + 10 !== row.sequence
    ) {
      flush(group);
      group.current = {
        name: row.name,
        type: row.name[0],
        location: row.location,
        regulatory: row.regulatory,
        points: [point],
      };
    } else group.current.points.push(point);
    if (point) group.previous = row;
    if (point && !row.nextFix) flush(group);
    groups.set(key, group);
  }
  return [...groups.values()].flatMap((group) => (flush(group), group.paths));
}

function flush(group) {
  if (group.current?.points.length) {
    const index = group.paths.length;
    group.current.id = `${group.current.name}:${group.current.location}:${group.current.regulatory}:${index}`;
    group.paths.push(group.current);
  }
  group.current = null;
  group.previous = null;
}
export default buildAirways;
