import { default as resolveWebNetworkConfiguration } from "./config/web.mjs";
import { default as resolveWebServiceConfiguration } from "./config/services.mjs";
import { default as registerApplicationShutdown } from "./lifecycle/shutdown.mjs";

async function startWebApplication(dependencies) {
  dependencies.loadEnvironment({ quiet: true });
  const configuration = {
    ...resolveWebNetworkConfiguration(process.env, dependencies.parseAdsbLocation),
    ...resolveWebServiceConfiguration(process.env, dependencies.parseMetarStations),
  };
  const { port, feedPort, location, elevationFeet, radarViewSettings } = configuration;
  const airportDatabase = dependencies.createAirportDatabase(configuration.airportDatabasePath);
  const metarLookup = dependencies.createMetarLookup(configuration.metarStations);
  const log = dependencies.createLogger({ level: configuration.logLevel });
  dependencies.registerHandlers({ log });
  const feed = dependencies.createAircraftFeed({
    host: configuration.feedHost,
    port: feedPort,
    locationLatitude: process.env.ADSB_LAT,
    locationLongitude: process.env.ADSB_LON,
    onError: (error) => log.warn(`ADS-B stream error: ${error.message}`),
  });
  const lookup = dependencies.createAdsbLolLookup();
  const enrichedFeed = dependencies.createAircraftEnrichmentFeed(feed, lookup);
  const remoteSource = dependencies.createAdsbLolRemoteSource({
    location,
    defaultRangeNm: radarViewSettings.defaultRangeNm,
    enabled: configuration.adsbLolRemoteEnabled,
    pollIntervalMs: configuration.adsbLolPollIntervalMs,
    lookup,
    onError: (error) => log.warn(`ADSB.lol remote feed error: ${error.message}`),
    onRequest: ({ radiusNm, apiKeyHeaderPresent }) =>
      log.debug(
        `ADSB.lol re-api query: radius=${radiusNm} NM; x-api-key header ${apiKeyHeaderPresent ? "present" : "missing"}.`,
      ),
  });
  const mergedFeed = dependencies.createMergedAircraftFeed(enrichedFeed, remoteSource, {
    defaultRangeNm: radarViewSettings.defaultRangeNm,
  });
  const app = await dependencies
    .createRadarServer({
      feed: mergedFeed,
      location,
      elevationFeet,
      ...radarViewSettings,
      airportDatabase,
      metarLookup,
    })
    .catch(async (error) => {
      await Promise.allSettled(
        [mergedFeed, enrichedFeed, feed, airportDatabase].map(async (resource) =>
          resource?.close(),
        ),
      );
      throw error;
    });
  const shutdown = registerApplicationShutdown({
    app,
    resources: [mergedFeed, enrichedFeed, feed, airportDatabase],
    log,
    registerSignals: dependencies.registerSignals,
  });
  try {
    await app.listen({ host: "0.0.0.0", port });
  } catch (error) {
    await shutdown();
    throw error;
  }
  log.info(`Web application listening at TCP endpoint ${port}`);
  return { app, feed: mergedFeed, shutdown };
}
export default startWebApplication;
