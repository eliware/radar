import { expect, test } from "@jest/globals";
import { default as createNasrTemporaryPath } from "../../../../../src/backend/nasr/import/temporary/path.mjs";

test("adds a unique process-specific suffix to the requested output path", () => {
  const first = createNasrTemporaryPath("/tmp/nasr.sqlite");
  const second = createNasrTemporaryPath("/tmp/nasr.sqlite");
  expect(first).toMatch(/nasr\.sqlite\.tmp-\d+-\d+$/);
  expect(second).not.toBe(first);
});
