# [![eliware.org](https://eliware.org/logos/brand.png)](https://discord.gg/M6aTR9eTwN)

## @eliware/radar [![License](https://img.shields.io/github/license/eliware/radar)](https://github.com/eliware/radar/blob/main/LICENSE) [![CI](https://github.com/eliware/radar/actions/workflows/ci.yaml/badge.svg)](https://github.com/eliware/radar/actions/workflows/ci.yaml)

Displays decoded aircraft data and aviation reference layers in a web application with HTTP and WebSocket interfaces.

## Table of Contents

- [Features](#features)
- [Requirements](#requirements)
- [Setup](#setup)
- [Usage](#usage)
- [Development](#development)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)
- [Security](#security)
- [Configuration](#configuration)
- [Routes](#routes)
- [Assets](#assets)
- [Development server](#development-server)
- [Build](#build)
- [Deployment](#deployment)
- [Support](#support)
- [Links](#links)
- [License](#license)

## Features

radar displays aircraft from an SBS/BaseStation TCP stream. Read the [user guides](docs/README.md) for installation and app details.

## Requirements

Use Node.js 26 or later for local operation. Use Git LFS to retrieve the FAA NASR database.

## Setup

Run `npm ci` from the repository root. Run `git lfs pull` to retrieve the database. Copy [.env.example](.env.example) when you want custom settings.

## Usage

Run `npm run build`, then run `node bin/radar.mjs`. Open `http://localhost:3070` by default. Read the [web guide](docs/web-api.md) for setup and controls. See [release notes](RELEASE_NOTES.md) for released changes.

## Development

Read [AGENTS.md](AGENTS.md) before changing files. Add a same-path `.test.mjs` file for each `src/` `.mjs` file. Use [specifications](specs/README.md) and keep the owning guide current.

## Testing

Run focused tests first during development. Run `npm test -- tests/shared/sbs-message.test.mjs` for one test file. Run `npm test -- tests/shared/sbs-message.test.mjs tests/shared/tcp-feed.test.mjs` for two test files.

## Troubleshooting

Check the [web guide](docs/web-api.md), [configuration guide](docs/configuration.md), or [Enterprise Linux Compose guide](docs/linux-compose.md) for common setup problems.

## Security

The web API has no authentication. Limit access to a trusted network. Keep credentials and private configuration out of Git.

## Configuration

Set runtime values in `.env` or the process environment. See the [configuration guide](docs/configuration.md) for defaults and validation rules.

## Routes

See the [web guide](docs/web-api.md#http-routes) for HTTP routes and the WebSocket endpoint.

## Assets

radar serves app files from `public/` and browser bundles from `dist/`. See the [asset guide](docs/web-api.md#browser-assets) for routes and output names.

## Development server

Run `npm run build`, then run `node bin/radar.mjs`. The server listens on port `3070` by default.

## Build

Run `npm run build` to create `dist/client.js` and split chunks under `dist/chunks/`.

## Deployment

Deploy on Enterprise Linux with [Docker Compose](docs/linux-compose.md).

## Support

For help, questions, or to chat with the author and community, visit:

[![Discord](https://eliware.org/logos/discord_96.png)](https://discord.gg/M6aTR9eTwN)[![eliware.org](https://eliware.org/logos/eliware_96.png)](https://discord.gg/M6aTR9eTwN)

**[eliware.org on Discord](https://discord.gg/M6aTR9eTwN)**

## Links

- [Home Page](https://eliware.org)
- [GitHub Org](https://github.com/eliware)
- [GitHub Repo](https://github.com/eliware/radar)
- [Bug Reports](https://github.com/eliware/radar/issues)
- [Discord](https://discord.gg/M6aTR9eTwN)

## License

[MIT © eliware](LICENSE)
