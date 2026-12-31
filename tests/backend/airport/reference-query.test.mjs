import { expect, jest, test } from "@jest/globals";
import { default as createAirportReferenceQuery } from "../../../src/backend/airport/reference-query.mjs";

function createQuery({ airports = [], runways = [] } = {}) {
  const airportStatement = { all: jest.fn(() => airports) };
  const runwayStatement = { all: jest.fn(() => runways) };
  const database = {
    prepare: jest.fn().mockReturnValueOnce(airportStatement).mockReturnValueOnce(runwayStatement),
  };
  return { query: createAirportReferenceQuery(database), airportStatement, runwayStatement };
}

test("maps only airports inside the requested range", () => {
  const { query, airportStatement, runwayStatement } = createQuery({
    airports: [
      { faaId: "PWM", icao: "KPWM", latitude: 43.6, longitude: -70.3 },
      { faaId: "BAD", latitude: Number.NaN, longitude: -70.3 },
      { faaId: "FAR", latitude: 45, longitude: -70 },
    ],
  });
  const result = query({ latitude: 43.6, longitude: -70.3 }, 0, 20);
  expect(airportStatement.all).toHaveBeenCalledWith(
    expect.any(Number),
    expect.any(Number),
    expect.any(Number),
    expect.any(Number),
  );
  expect(result).toHaveLength(1);
  expect(result[0].icao).toBe("KPWM");
  expect(result[0].runways).toEqual([]);
  expect(runwayStatement.all).toHaveBeenCalledWith('["PWM"]');
});

test("returns early without fetching runway ends when no airports are in range", () => {
  const { query, runwayStatement } = createQuery();
  expect(query({ latitude: 43, longitude: -70 }, 0, 20)).toEqual([]);
  expect(runwayStatement.all).not.toHaveBeenCalled();
});
