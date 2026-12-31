# Enterprise Linux Compose deployment

This guide runs Radar and readsb together on Enterprise Linux with RTL-SDR receivers. Docker Compose builds Radar locally and pulls readsb and feeder images from GitHub Container Registry (GHCR). The private network carries decoded data. Radar listens on host TCP port `3070`.

## Requirements

- Enterprise Linux with Docker Engine and the Docker Compose plugin.
- Node is not required on the host to run the Compose deployment.
- Two RTL-SDR receivers connected to the host. Use one for 1090 MHz and the second for UAT at 978 MHz.
- An antenna and received aircraft are not required for the containers to report healthy status.
- Git LFS to retrieve the NASR SQLite database when cloning the repository.

The Compose configuration binds `/dev/bus/usb` into readsb and grants access to USB character devices (major 189). This lets the container see device nodes when the receiver is re-enumerated. The container is not privileged. Keep host USB permissions and Docker access for trusted administrators only.

The dump978 container uses the second receiver and decodes UAT at 978 MHz. Set `UAT_SDR_DEVICE` to that receiver's serial number. The decoder exposes raw UAT on private TCP port `30978`. Readsb combines that input with its 1090 MHz receiver.

The Ultrafeeder container reads readsb Beast data at private TCP endpoint `30005`. It has no SDR access. Radar keeps its SBS connection at endpoint `30003`. Set `ADSB_LAT`, `ADSB_LON`, and `ADSB_ALT` in `.env` for the antenna location and altitude in feet above sea level.

Radar and both feeders use these location values. Set `ADSBX_SITENAME` to name the ADSBExchange MLAT receiver. Use letters, numbers, underscores, or hyphens. Create a stable `ADSBX_UUID` with `uuidgen` to identify the receiver.

The Radar image uses eliware's CentOS 10 Node.js 26 base. The readsb container uses `ghcr.io/wiedehopf/readsb:latest`. Compose checks GHCR for that `latest` tag when you run `docker compose up`.

The FlightAware PiAware container reads Beast data at private TCP endpoint `30005` and raw UAT from dump978 at `30978`. It receives data through network connections and does not access the receiver hardware. Its assigned `PIAWARE_FEEDER_ID` is in `.env`, keeping the site identity stable. Claim the receiver through FlightAware. Set its location and antenna altitude on the FlightAware stats page.

Flightradar24 uses the readsb Beast endpoint `30005` and dump978 UAT endpoint `30978`. UAT sharing needs a separate key. After you get a sharing key, run `docker compose run --rm --no-deps --entrypoint /usr/bin/fr24feed fr24 --signup --configfile=/tmp/config.txt` interactively for 1090 MHz. Supply the account email and antenna location. Select Beast TCP, host `readsb`, and endpoint `30005`. Disable MLAT.

This command runs the signup tool directly before a sharing key exists.

Set `FR24_KEY` in `.env` to enable Flightradar24 data sharing. The default Flightradar24 container has an empty key and does not share data until you add one. MLAT is disabled in Compose. Keep it disabled while sharing with other networks, as Flightradar24 recommends.

Request a separate UAT sharing key from Flightradar24 with this command:

```sh
docker run -it --rm --entrypoint /usr/bin/fr24feed ghcr.io/sdr-enthusiasts/docker-flightradar24:latest --signup --uat --configfile=/tmp/config.txt
```

Provide the account email and the antenna location. Use no key at the sharing key prompt. Select receiver option `2` and use port `30978`. Save the new key as `FR24_UAT_KEY` in `.env`. The FR24 container connects to dump978 when that key exists. The decoder runs without this key.

The Ultrafeeder container runs in network-only mode. It sends readsb Beast data from endpoint `30005` to ADSBExchange and ADSB.lol. Each destination uses its own UUID and MLAT connection.

Set a stable `ADSBLOL_UUID` in `.env` for the feeder. Radar accepts an optional `ADSBLOL_API_KEY` for re-api aircraft requests. Keep that key private.

The ADSB.lol MLAT connection uses receiver privacy. This hides the receiver from the public MLAT map. Start the feeder with `docker compose up -d adsblol`. Check `docker compose logs -f adsblol` for both connections.

## Configure and start

Clone the repository with Git LFS enabled, then open the checkout:

```sh
git lfs install
git clone git@github.com:eliware/radar.git
cd radar
git lfs pull
```

Copy `.env.example` to `.env`. Set `READSB_DEVICE` and `UAT_SDR_DEVICE` to the receiver serial numbers or device indexes. Set `ADSB_LAT`, `ADSB_LON`, and `ADSB_ALT` to the antenna location and elevation. Set `ADSBX_UUID`, `PIAWARE_FEEDER_ID`, and `ADSBLOL_UUID` to stable feeder IDs. Set `FR24_KEY` to enable Flightradar24 data sharing.

Use `uuidgen` to create UUID values, then keep them stable. Set `ADSBX_SITENAME` to label your receiver. See [Runtime configuration](configuration.md) for all variables.

The default Compose stack starts six containers: `dump978`, `readsb`, `radar`, `piaware`, `adsblol`, and `fr24`. The `adsblol` container handles both destinations. Deployment removes the former standalone `adsbx` container as an orphan. Set `FR24_UAT_KEY` only after Flightradar24 issues a UAT key.

## Verify and revert feeder changes

Run `docker compose config` to inspect both destinations before starting the stack. Keep the output private because it contains feeder UUIDs.

Run `npm run verify:compose` to check both destinations with dummy values. The command requires Docker Compose and does not start containers.

Run `docker compose logs -f adsblol` after an approved deployment. Check the ADSBExchange and ADSB.lol connections separately.

To revert, restore the previous Compose configuration with the standalone `adsbx` container. Follow your deployment process before restarting the stack.

Compose sets `ADSB_HOST=readsb` and `ADSB_PORT=30003`. It does not publish the host input endpoint. Open Radar at `http://<server-ip>:3070` on the LAN.

## Build and check

Use Node.js 26 or later for repository development. From the repository root, install the locked dependencies and run the project checks:

```sh
npm ci
npm test
npm run lint
npm run format:check
npm run build
```

Keep changes in this checkout. To build and run the current source through Compose, use `docker compose up -d --build --remove-orphans` after making changes.

Build and start the default stack:

```sh
docker compose up -d --build --remove-orphans
docker compose ps
```

Compose waits for readsb's SBS listener before starting Radar. Check the app endpoints from the host:

```sh
curl -i http://127.0.0.1:3070/health
curl -i http://127.0.0.1:3070/ready
```

`/health` confirms that Radar responds to requests. `/ready` returns HTTP 200 when Radar connects to readsb and HTTP 503 while that connection is down. Readiness does not depend on aircraft reception. An antenna is not required for a healthy container status.

## Operate

After committing app changes, run `npm run deploy:compose` to build and start the default Compose stack. You can also run `docker compose up -d --build --remove-orphans`. Then check both endpoints:

```sh
npm run deploy:compose
curl -i http://127.0.0.1:3070/health
curl -i http://127.0.0.1:3070/ready
```

Inspect container state and logs:

```sh
docker compose ps
docker compose logs -f radar readsb dump978
```

Run these commands to start the receiver decoder again and check Radar's connection:

```sh
docker compose restart readsb
curl -i http://127.0.0.1:3070/ready
```

If an RTL-SDR is unplugged and re-enumerated, its container can see the new node through the bound USB bus. Check `docker compose logs -f readsb dump978` for device detection, then check `/ready` again. A healthy listener does not confirm RF reception. Check for aircraft after installing the antenna.

Stop the stack while keeping its containers:

```sh
docker compose stop
```

Use `docker compose start` to run it again. To stop and remove the containers and private network:

```sh
docker compose down
```

After updating source or configuration, run:

```sh
git pull
git lfs pull
docker compose up -d --build --remove-orphans
```

## Browser screenshots

With the stack running, install Puppeteer's Chrome and capture both above-fold and full-page images at all configured desktop and iPhone viewports:

```sh
npm ci
npm run puppeteer
RADAR_SCREENSHOT_VIEWPORTS=all npm run screenshots
```

Images are written to `artifacts/screenshots/`. Use `RADAR_SCREENSHOT_URL`, `RADAR_SCREENSHOT_VIEWPORTS`, `RADAR_SCREENSHOT_MODES`, or `RADAR_SCREENSHOT_DIR` to select a server, viewport, mode, or output directory. The configured viewport names are defined in `src/frontend/responsive/screenshot/viewports.mjs`.
