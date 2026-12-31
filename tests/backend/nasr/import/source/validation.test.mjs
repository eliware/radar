import { expect, jest, test } from "@jest/globals";
import { default as validateNasrSource } from "../../../../../src/backend/nasr/import/source/validation.mjs";
import { createNasrTestDatabase } from "../../../../../test-fixtures/nasr-database.mjs";

function retainOnClose(database) {
  return {
    exec: (...args) => database.exec(...args),
    prepare: (...args) => database.prepare(...args),
    close: jest.fn(),
  };
}

test("opens the source read-only and closes the connection", () => {
  const database = retainOnClose(createNasrTestDatabase());
  const Database = jest.fn(() => database);
  validateNasrSource(Database, "source.sqlite");
  expect(Database).toHaveBeenCalledWith("source.sqlite", { readOnly: true });
  expect(database.close).toHaveBeenCalledTimes(1);
});
