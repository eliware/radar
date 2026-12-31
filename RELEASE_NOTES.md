# Release Notes

## 27.0.0 — 2026-12-31

### Added

- Add NASR import checks for SQLite integrity, required schema, indexes, and query plans.
- Add documented health and readiness endpoints, browser controls, and responsive screenshot checks.

### Changed

- Update `@eliware/common` and `@eliware/test` to 27.0.0. Update Three.js, Webpack, and locked dependencies.
- Store the FAA NASR database dated December 24, 2026 with Git LFS.
- Remove the validation-only Dev deployment. Deploy to NAS with SSH for matching `vX.Y.Z` version tags.
- Send the version-tag notice after deployment. The notice does not open an SSH connection.
- Remove Windows task guides and platform-specific instructions for Enterprise Linux support.
- Refactor airway, ARTCC boundary, METAR, dashboard, legend, tile, and lifecycle helpers into focused modules.

### Fixed

- Close receiver connections when the web server cannot start, and manage shutdown and screenshot-page lifecycle edges.
- Correct airspace outlines, zoom when no aircraft appear, radar controls, receiver timing, cache expiry, and request behavior.
- Keep airway labels, runway references, METAR ages, and radar overlays aligned across views.
- Validate remote aircraft records and retry timing, and preserve updated reference data after request failures.

## 21.0.0 — 2026-12-19

### Fixed

- Close receiver connections when the web server cannot start.

### Changed

- Update the shared eliware packages to 21.0.0.
- Update Lighthouse and Webpack.

## 20.1.0 — 2026-12-17

### Fixed

- Include nearby reference data across the international date line.

### Changed

- Update the shared eliware runtime and test packages to 20.1.0.
- Update Webpack to 5.114.0.

## 19.2.0 — 2026-12-17

### Added

- Add `npm run verify:compose` to verify both feeder configurations with dummy values.

### Changed

- Send ADSBExchange and ADSB.lol data through the same Ultrafeeder container. Keep a separate UUID for each destination.
- Remove obsolete containers during Compose deployment to prevent duplicate feeds.

### Fixed

- Stop reference retries and discard pending results when the dashboard closes.

## 19.0.1 — 2026-12-14

### Added

- Add a browser favicon and the standard mobile web app metadata.

## 19.0.0 — 2026-12-14

### Changed

- Import the FAA NASR database dated November 26, 2026.
- Update the package description and keywords for the aviation web application.
- Set the default HTTP port to 3070.

### Fixed

- Keep the PiAware health check green when UAT traffic is quiet, while retaining its FlightAware, 1090 MHz, and web server checks.
- Preserve ADSB.lol feeder settings across YAML lines so readsb and MLAT start.

### Breaking changes

- Change the default HTTP port from 1390 to 3070. Update browser URLs, firewall rules, and proxy settings. Set `PORT=1390` to use port 1390 in local or Compose deployments.

## 15.2.0 — 2026-11-23

### Added

- Add UAT reception at 978 MHz through dump978 and a second RTL-SDR.
- Route UAT data through readsb to radar, FlightAware, and Flightradar24.
- Add `npm run deploy:compose` to build and start containers during NAS deployment.

### Changed

- Replace the locally built readsb container with `ghcr.io/wiedehopf/readsb:latest`.
- Use eliware's CentOS 10 Node.js 26 image for both radar Docker stages.
- Update the package to 15.2.0 and refresh its dependency lockfile.
- Refactor ESM modules to use one default export and split rendering, setup, and import responsibilities into focused modules.
- Expand end-user guides for configuration, Compose deployment, HTTP and WebSocket APIs, browser assets, and screenshot checks.

### Fixed

- Check the readsb TCP port with Bash because its container image does not include `nc`.
- Cancel pending phone compass permission requests when users tap FOLLOW again.
- Preserve valid runway ends when NASR contains an invalid opposite end.
- Join airway segments at ten-unit sequence intervals.
- Project ARTCC boundaries once for each home location, then skip segments outside the requested range.
- Open temporary NASR output databases in read-write mode before installing indexes.
- Apply reference layers after a failed range request succeeds on retry.

## 15.1.0 — 2026-11-15

### Added

- Add an app-side ADSB.lol API key in the `x-api-key` header. Add a configurable polling interval and request logs that confirm key use without showing the key.
- Add `ADSBLOL_REMOTE` to disable app lookups while the feeder keeps running.
- Honor `Retry-After` when ADSB.lol rate limits a request. Use exponential backoff with a five-minute maximum when the response has no valid retry time.
- Add local-only aircraft mode, separate runway base-leg visibility, and source-based flight-strip colors.
- Use aircraft-shaped diamonds for history marks. Keep them for two minutes and fade them with age.

### Changed

- Update the NASR database to the 2026-10-29 release and document its import and indexing workflow.
- Use the package version in radar request user-agent strings and their tests.
- Keep aircraft, airport references, runways, procedures, and other overlays in sync while the 3D camera moves.
- Make ADSB.lol polling configurable, default it to 15 seconds, and keep remote polling radius tied to the current radar view.
- Update @eliware/common and outdated direct dependencies. Refresh the lockfile and align package metadata with version 15.
- Expand end-user setup, configuration, API, deployment, and feeder documentation.
- Refactor application, test, and support modules into focused responsibilities while preserving documented behavior.

### Fixed

- Show the source of each remote aircraft. Local-only mode immediately removes saved remote targets and trails.
- Validate remote aircraft addresses and coordinates before accepting records.
- Set perpendicular runway marks 10 nautical miles from extension ends.
- Set water tile rows to valid polar indices. Support radar shutdown and aircraft updates, and use the browser fallback when WebGL cannot start.
- Require HTTPS or localhost for compass tracking. Refine the mobile legend and flight-strip layout.

### Breaking changes

- Remove the ADS-B terminal CLI and its supporting tests, documentation, and specifications.

## 14.0.0 — 2026-10-21

### Added

- Add a responsive web radar with a 2D Canvas fallback and mobile gestures.
- Add desktop and mobile flight strips with compact fields, no headers, and aligned columns.
- Add a responsive ADS-B CLI table and JSON debug output for each aircraft update.
- Add range rings that adapt to radar zoom and omit unit labels.
- Add a passive compass that shows radar heading.
- Add range-based loading for airports and other reference data.
- Add paved runway guides with endpoint elevations and dotted lines.
- Add dotted, color-coded ILS, SID, and STAR paths.
- Add decoded METAR reports for configured stations.
- Add cached aircraft type and flight route lookups.
- Add optional client-side water outlines.
- Add aircraft labels, predicted paths, history marks, and age-based dimming.
- Add callsign retention when later updates contain blank or placeholder values.
- Add stable CLI table borders during redraws and terminal resizing.
- Add aligned radar labels, ring labels, and line gaps.
- Add filters for short or unpaved runways.
- Add a Git LFS copy of NASR data for local deployment.

### Changed

- Pad numeric METAR wind directions to three digits with leading zeros.
