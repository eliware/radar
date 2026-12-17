import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

const systemEnvironment = Object.fromEntries(
  Object.entries(process.env).filter(([name]) =>
    /^(path|systemroot|pathext|home|userprofile|temp|tmp|comspec|programdata|programfiles|localappdata|appdata|windir)$/i.test(
      name,
    ),
  ),
);
const environment = {
  ...systemEnvironment,
  ADSB_LAT: "43",
  ADSB_LON: "-70",
  ADSB_ALT: "300",
  READSB_DEVICE: "1090",
  UAT_SDR_DEVICE: "978",
  ADSBX_UUID: "00000000-0000-4000-8000-000000000001",
  ADSBX_SITENAME: "TestStation",
  ADSBLOL_UUID: "00000000-0000-4000-8000-000000000002",
  PIAWARE_FEEDER_ID: "00000000-0000-4000-8000-000000000003",
};
const output = execFileSync(
  "docker",
  ["compose", "--env-file", ".env.example", "config", "--format", "json"],
  { encoding: "utf8", env: environment },
);
const { services } = JSON.parse(output);
const feeder = services.adsblol;
assert.equal(services.adsbx, undefined);
assert.equal(feeder.environment.READSB_NET_ONLY, "true");
assert.equal(feeder.environment.READSB_LAT, environment.ADSB_LAT);
assert.equal(feeder.environment.READSB_LON, environment.ADSB_LON);
assert.equal(feeder.environment.READSB_ALT, `${environment.ADSB_ALT}ft`);
assert.equal(feeder.depends_on.readsb.condition, "service_healthy");
assert.deepEqual(feeder.environment.ULTRAFEEDER_CONFIG.split(";"), [
  "adsb,readsb,30005,beast_in",
  `adsb,feed1.adsbexchange.com,30004,beast_reduce_plus_out,uuid=${environment.ADSBX_UUID}`,
  `mlat,feed.adsbexchange.com,31090,uuid=${environment.ADSBX_UUID},input_connect=readsb:30005,name=TestStation`,
  `adsb,in.adsb.lol,30004,beast_reduce_plus_out,uuid=${environment.ADSBLOL_UUID}`,
  `mlat,in.adsb.lol,31090,39599,uuid=${environment.ADSBLOL_UUID},input_connect=readsb:30005,--privacy`,
]);
console.log("Compose feeder configuration matches both destinations.");
