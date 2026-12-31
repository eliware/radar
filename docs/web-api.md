# Radar web API and view

Radar provides a web dashboard, HTTP API, and WebSocket connection. The server reads aircraft data from an SBS/BaseStation TCP connection.

## Start the app

Use Node.js 26 or later. Run `git lfs install` and `git lfs pull` to retrieve the NASR database. From the repository root, run `npm ci`, then `npm run build`. Run `node bin/radar.mjs` to start the server.

The server listens on `0.0.0.0` and uses TCP port `3070` by default. Open `http://localhost:3070` on the server computer. Find its Wi-Fi address and open `http://<computer-ip>:3070` on a device on the same network. Use `Ctrl+C` to stop the server.

Set runtime options in `.env` or the process environment. See [Configuration](configuration.md) for defaults, accepted values, and validation rules. Radar has no authentication or built-in TLS. Limit access to a trusted network, and use an HTTPS proxy when phone compass access needs TLS.

## Startup errors

If the web server cannot start, check which process uses `PORT`. Set an available port in `.env`. Start Radar again. Radar closes receiver connections when the web server fails to start.

## HTTP routes

| Method and path                | Response                                                                                                                                                                                  |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /health`                  | `200` and `{ "status": "ok" }` when the server can answer requests.                                                                                                                       |
| `GET /ready`                   | `200` and `{ "status": "ready" }` when Radar has an active SBS TCP connection. If disconnected, `503` and `{ "status": "not_ready" }`. Aircraft reception is not required.                |
| `GET /api/config`              | Home location, elevation, default range, and heading.                                                                                                                                     |
| `GET /api/aircraft`            | Current aircraft list.                                                                                                                                                                    |
| `GET /api/metar`               | Decoded reports for configured airports. `502` if VATSIM data is unavailable.                                                                                                             |
| `GET /api/airports`            | Airports and runway ends.                                                                                                                                                                 |
| `GET /api/navaids`             | VOR, VOR/DME, and VORTAC records.                                                                                                                                                         |
| `GET /api/airspace-boundaries` | FAA ARTCC boundary paths.                                                                                                                                                                 |
| `GET /api/ils`                 | ILS approaches and matching marker beacons.                                                                                                                                               |
| `GET /api/procedures`          | SID and STAR paths.                                                                                                                                                                       |
| `GET /api/airways`             | RNAV, Jet, and Victor airway paths.                                                                                                                                                       |
| `POST /api/route-lookups`      | Enables or disables route lookups. Send `{ "enabled": true }` or `{ "enabled": false }` as JSON. Returns `400` for a non-boolean value. Returns `501` when route lookups are unavailable. |
| `GET /ws`                      | WebSocket aircraft snapshots. Clients send viewport and local-only settings.                                                                                                              |

The six reference-data routes are `/api/airports`, `/api/navaids`, `/api/airspace-boundaries`, `/api/ils`, `/api/procedures`, and `/api/airways`. Each accepts `minRangeNm` and `maxRangeNm`. The minimum defaults to `0`. The maximum is required. Use a nonnegative minimum less than 300 nautical miles.

Invalid ranges return `400`. The routes return `503` when the NASR database or home location is unavailable.

`GET /api/config` returns the home location, elevation, default range, and heading. Its location value is `null` when coordinates are not configured. `GET /api/aircraft` returns the current merged aircraft list. `GET /api/metar` returns `{ "stations": [], "reports": [] }` when no stations are configured. It returns `502` when VATSIM data cannot be read.

## WebSocket

Connect to `ws://localhost:3070/ws` to receive aircraft snapshots. A snapshot has this shape:

```json
{
  "event": "aircraft-snapshot",
  "aircraft": [],
  "localFurthestDistanceNm": 0
}
```

The `aircraft` value is an array of current local and remote targets. Each target includes an ICAO address, location, and available decoded fields. The server sends snapshots once each second while a browser is connected.

Send a viewport message to set the view radius and source filter:

```json
{ "type": "viewport", "radiusNm": 20, "localOnly": false }
```

Set `radiusNm` to the on-screen radius in nautical miles. Radar rounds the value up and limits it to 1 through 300. Set `localOnly` to `true` to omit remote-only targets. The browser sends this message when its view changes and after it reconnects.

While clients request remote aircraft, Radar polls the ADSB.lol re-api every 15 seconds after success by default. Set `ADSBLOL_POLL_INTERVAL_MS` to change the interval. Set `ADSBLOL_REMOTE=false` to disable these requests.

If a response includes `Retry-After`, Radar follows the server's requested wait. Without a valid header, Radar applies exponential backoff with a five-minute limit.

Each browser sends its screen radius. The backend queries to the largest connected radius, capped at 300 nautical miles. Polling stops when all clients disconnect.

Remote aircraft are combined with local readsb reports by ICAO address. When both sources report a target, readsb fields replace remote fields. ADSB.lol re-api supplies type codes and callsigns. Radar requests route data only when a remote record lacks a departure or arrival airport code. Local targets are green, remote-only targets are amber, and both sources use bright red for emergency aircraft. Targets fade with age and remote-only targets expire when reports stop.

Key L shows local readsb aircraft only. Clicking AIRCRAFT applies the same toggle without changing its appearance. Browser storage remembers this mode. ADSB.lol polling pauses when all connected browsers select local-only mode and resumes when any browser requests remote aircraft.

ADSB.lol identifies re-api data as ODbL 1.0 in its [feeder re-api documentation](https://www.adsb.lol/docs/feeders-only/re-api/).

Local aircraft types come from ADSB.lol v2 lookup by ICAO address. Departure and arrival fields use ADSB.lol route JSON by callsign. Results remain in memory. Lookup failures do not stop aircraft updates.

Route data can be inaccurate or missing, especially when callsigns are reused. Unavailable fields stay blank.

The browser reconnects after a WebSocket failure. It waits one second before the first retry, then doubles the interval to a maximum of 30 seconds. After reconnecting, it requests a new snapshot. The server retries the receiver connection after two seconds.

## Radar view

The radar is a black square, aligned to the top left. The default view is centered on home. The default heading and range use `RADAR_DEFAULT_ROTATION` and `RADAR_DEFAULT_RANGE_NM`. The range starts at the configured default or five nautical miles more than the furthest locally detected aircraft. The larger value is used.

Remote aircraft do not change auto-zoom. The range limits are 1 and 300 nautical miles.

At ranges under 10, ring intervals are one mile and labels appear every two miles. From 10 to less than 60, rings appear every five miles and labels every 10. From 60 to less than 150, rings appear every 10 miles and labels every 20. At ranges of 150 or more, rings appear every 25 miles and labels every 50. Dark minor rings sit halfway between. Ring labels omit units and sit along a northwest radial, leaving an opening in the rings without a radial line.

The scale bar shows a distance no greater than the selected radar range and fits the available scope width.

The radar shows green symbols while connected. It shows dark gray symbols when the receiver connection drops. Aircraft symbols are hollow diamonds.

Labels show callsign, altitude, vertical trend, speed, and known type. If callsign is missing or a placeholder, the label uses the ICAO address. Aircraft marks and labels fade with age. Targets are removed after two minutes without an update.

A predicted path lasts 60 seconds. Hollow diamond history markers show aircraft locations from the previous two minutes and fade as they age.

ADS-B altitude is barometric altitude. It may not match true altitude above mean sea level.

The 3D view uses Three.js. When WebGL cannot start, Radar uses 2D Canvas. Both views show the same aircraft, range rings, reference data, and water outlines. The Canvas view has no vertical height. The 3D camera uses its frustum for reference data and skips overlay points outside its depth planes. Polling uses zoom and viewport dimensions, so tilt does not expand the ADSB.lol radius.

On desktop, move the pointer while holding the left button to turn the view. Hold the right button to pan. Use the scroll wheel to zoom. On mobile, keep home centered. Pinch to zoom and twist two fingers to turn. Panning is disabled on mobile.

The compass shows the current heading. Click the compass or use the Home key to restore the configured default heading and range. Use `Enter` or `Space` when the compass has focus. The compass shows N, S, E, and W. Its center shows a three-digit heading from `000` to `359`.

On mobile, select FOLLOW PHONE to align the radar with the device compass. Select it again to stop tracking. The browser may request sensor permission after the tap. Use HTTPS outside localhost. The radar shows a status when sensor access is unavailable or denied. Manual control remains available when tracking is off.

Use the Up and Down arrow keys to change range. Use the Left and Right arrow keys to turn the radar by 15 degrees. In the 3D view, use Ctrl with Up or Down to tilt the camera. Do not use these keys when an editable field has focus.

Use W to show or hide muted lake and ocean outlines. The browser requests vector tiles from OpenFreeMap. It does not use a Radar server proxy or save tiles to disk. Map data attribution appears at lower left.

The radar legend has a transparent background and aligns each symbol with its label. Wide views use two columns. Narrow views use one. Tap or click a layer entry to apply its matching keyboard toggle. M controls METAR and F controls flight strips.

- Key A toggles airports, their Class B/C/D airspace, runways, and runway guides.
- Key N toggles VORs. Key R toggles runways. Key E toggles extended runway centerlines.
- Key B toggles base legs. The clickable legend orders `B BASE` after `E ERCL`.
- In two-column legends, `I ILS` starts the second column. Clickable legend entries match their keys.
- Key I toggles ILS courses and marker beacons. Key S toggles SIDs and STARs together.
- Key Q toggles RNAV airways. Key J toggles Jet airways. Key V toggles Victor airways. Key W toggles water.
- Key M toggles METARs. Hidden METARs stop refreshing. Key F toggles flight strips.
- Key L shows only local readsb aircraft. Click AIRCRAFT to apply the same toggle.

When flight strips are hidden, the radar fills the viewport and route lookups for ORIG/DEST pause. Browser local storage saves visibility choices and restores them on refresh.

## Airport and procedure layers

The browser requests reference data inside the current view and keeps results in browser memory. If a request fails, the browser retries with increasing delays. Closing the dashboard stops retries.

Both views request only new distance bands as they expand. The 3D view uses frustum intersections with ground and terminal airspace heights to set query limits. Reference requests stop at 300 nautical miles.

Cached airspace meshes outside the current view are hidden. Overlay points behind the camera are skipped.

Airport markers use pale gray. Labels sit above the markers. VOR symbols and labels use blue. Runway guides use dark gray dotted lines.

ILS lines and markers use subdued purple, at about half the previous brightness. SID lines use subdued blue. STAR lines use subdued orange. Use `I` to show or hide ILS paths. Use `S` to show or hide SID and STAR paths together.

NASR has no local terminal-control boundary shapes. The radar can show FAA ARTCC boundary points and approximate Class B, C, and D shapes. The class shapes are not official boundaries.

## Flight strips and weather

Flight-strip panels sit beside the radar in landscape and under it in portrait. Use F to hide or show them. The radar fills the page while flight cards are hidden. Aircraft sort by distance, closest first.

Each flight card shows callsign, altitude and trend, type, heading and speed, squawk, bearing and rounded range, departure, and destination. Field headers and units are omitted.

Narrow layouts group fields into aligned rows. Local aircraft cards are green, remote-only cards are amber, and emergency cards are bright red. Cards use a black background, double outer border, and single row dividers. The list scrolls while scrollbars stay hidden. Cards fade with age and are removed after aircraft timeout. Refreshes preserve the scroll offset.

The 3D view shows a decoded VATSIM METAR table at the top center of the radar. Its fields are automation status, airport, flight category, age, wind direction, wind speed, visibility, weather, sky, temperature, dew point, and altimeter pressure. Flight category appears between airport and age, using green for VFR, yellow for MVFR, orange for IFR, and red for LIFR. The 2D view and narrow layouts show a one-line raw report ticker with the same category label and colors.

Set `METAR_STATIONS` to a comma-separated list of ICAO airport codes. The default list is `KLEW,KPWM,KBXM`. The app refreshes reports from VATSIM and caches them for five minutes.

## Check app health

Run `curl http://127.0.0.1:3070/health` to check server status. Run `curl http://127.0.0.1:3070/api/aircraft` to read current aircraft.

Run `curl "http://127.0.0.1:3070/api/airports?minRangeNm=0&maxRangeNm=20"` to read nearby airports. Use the same range values with `/api/navaids`, `/api/airspace-boundaries`, `/api/ils`, or `/api/procedures`.

Connect a WebSocket client to `ws://127.0.0.1:3070/ws` to read live updates.

## Browser checks

Run `npm run puppeteer` to install Chrome. Start the web app before taking screenshots. Run `npm run screenshots` to save screenshots under `artifacts/screenshots/`.

The screenshot command checks six viewports: four desktop sizes and two iPhone 12 sizes. It captures above-fold and full-page views by default. Run `npm run screenshots:primary` to capture only the 1280 by 1024 desktop view. Run `npm run lighthouse` while the app runs to save an accessibility report at `artifacts/lighthouse.json`.

Set these variables to select the screenshot target:

| Variable                     | Default                 | Accepted values                                                                                                                                            |
| ---------------------------- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `RADAR_SCREENSHOT_URL`       | `http://127.0.0.1:3070` | App URL.                                                                                                                                                   |
| `RADAR_SCREENSHOT_DIR`       | `artifacts/screenshots` | Output directory.                                                                                                                                          |
| `RADAR_SCREENSHOT_VIEWPORTS` | `all`                   | `all`, or a comma-separated list of `desktop-primary`, `desktop-1080p`, `desktop-1440p`, `desktop-2160p`, `iphone-12-portrait`, and `iphone-12-landscape`. |
| `RADAR_SCREENSHOT_MODES`     | `above-fold,full-page`  | `above-fold`, `full-page`, or both as a comma-separated list.                                                                                              |

## Browser assets

The Radar server owns these HTTP and WebSocket routes. It serves `/` and `/style.css` from `public/`, the manifest from `/manifest.webmanifest`, approved PNG icons under `/icons/:filename`, and install screenshots under `/screenshots/:filename`.

Run `npm run build` to create `dist/client.js` and split chunks under `dist/chunks/`. Webpack writes chunks with content-hashed names. The server exposes the bundle as `/client.js` and chunks as `/chunks/:filename`. Missing files and unapproved filenames return `404`. Run the build command again after frontend source changes.
