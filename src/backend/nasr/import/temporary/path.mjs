let nextId = 0;

function createNasrTemporaryPath(output) {
  nextId += 1;
  return `${output}.tmp-${process.pid}-${nextId}`;
}
export default createNasrTemporaryPath;
