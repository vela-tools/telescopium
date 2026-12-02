<p align="center">
  <img src="docs/assets/vela.png" alt="" width="88" height="88">
</p>

<h1 align="center">Telescopium</h1>

<p align="center">
  <strong>An entity browser for <a href="https://ngsi-ld.org/">NGSI-LD</a> context brokers.</strong><br>
  Browse, filter and query the entities of any broker from your browser.
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="https://vela-tools.github.io/telescopium/">Documentation</a> ·
  <a href="#editions">Editions</a> ·
  <a href="#sovereignty">Sovereignty</a> ·
  <a href="#community">Community</a> ·
  <a href="#license">License</a>
</p>

<p align="center">
  <a href="https://github.com/vela-tools/telescopium/actions/workflows/format.yaml"><img alt="format" src="https://github.com/vela-tools/telescopium/actions/workflows/format.yaml/badge.svg"></a>
  <a href="https://github.com/vela-tools/telescopium/actions/workflows/lint.yaml"><img alt="lint" src="https://github.com/vela-tools/telescopium/actions/workflows/lint.yaml/badge.svg"></a>
  <a href="https://github.com/vela-tools/telescopium/actions/workflows/test.yaml"><img alt="test" src="https://github.com/vela-tools/telescopium/actions/workflows/test.yaml/badge.svg"></a>
  <a href="https://github.com/vela-tools/telescopium/actions/workflows/dependencies.yaml"><img alt="dependencies" src="https://github.com/vela-tools/telescopium/actions/workflows/dependencies.yaml/badge.svg"></a>
  <a href="LICENSE.md"><img alt="license: EUPL-1.2" src="https://img.shields.io/badge/license-EUPL--1.2-blue"></a>
  <img alt="ngsi-ld v1.9.1" src="https://img.shields.io/badge/NGSI--LD-v1.9.1-orange">
</p>

<p align="center">
  <sub>Part of <a href="https://github.com/vela-tools">Vela Tools</a> · Based on EU open standards 🇪🇺 · Built in Ljubljana, Slovenia 🇸🇮 by SenLab d.o.o.</sub>
</p>

<p align="center">
  <img src="docs/assets/telescopium.png" alt="Telescopium connected to a local Scorpio broker: entity types, the query builder and saved queries on the left, the matching entities in a grid, and the details panel below">
</p>

---

> [!WARNING]
> Telescopium is in beta. It has been tested against the Scorpio broker only, it has no logins of its own, and it shows only the first page of results the broker returns. Read the [known limitations](#known-limitations) before you rely on it.

## How it works

Telescopium is a web application for reading the entities of an NGSI-LD context broker. You pick entity types, add conditions such as `pm10 > 50`, limit the search to an area, and Telescopium sends the query to the broker and shows the matching entities in a grid. Selecting an entity shows its attributes, with their units, sub-attributes and instances, and its raw JSON-LD.

Telescopium has no backend and no database. It runs in the browser and talks to the brokers you add. Queries you save are stored on the broker itself, as `TelescopiumQuery` entities, so everyone using the same broker sees them.

## Quick start

Run the container image, pointed at your broker:

```sh
docker run --rm -p 7362:7362 \
  -e TELESCOPIUM_BROKER_URL=https://broker.example.com/ngsi-ld/v1 \
  -e TELESCOPIUM_BROKER_NAME="My broker" \
  ghcr.io/vela-tools/telescopium:latest
```

Open http://localhost:7362. The broker must allow Telescopium's origin in its CORS settings and expose the `Link` and `NGSILD-Results-Count` headers. More brokers can be added in the app, from the broker button in the header.

Every image is signed and carries a build provenance attestation. Verify them with:

```sh
cosign verify ghcr.io/vela-tools/telescopium:latest \
  --certificate-identity-regexp '^https://github.com/vela-tools/telescopium/' \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com
gh attestation verify oci://ghcr.io/vela-tools/telescopium:latest --repo vela-tools/telescopium
```

To try Telescopium without a broker of your own, start it with a Scorpio broker. You need git, Docker with Compose, and Node.js for the demo data:

```sh
git clone https://github.com/vela-tools/telescopium.git
cd telescopium/docker
docker compose --profile app up -d --build
node seed.mjs
```

Open http://localhost:7362. Scorpio takes about a minute to start; run `node seed.mjs` once the broker in the header shows as connected. It adds about 120 demo entities of eight types, such as `AirQualityObserved`, `Building` and `ParkingSpot`, around Ljubljana. Pick `AirQualityObserved`, add the condition `pm10` `>` `50`, and run the query. `docker compose down -v` removes everything again.

For development, run `npm ci` and `npm run dev`, which serves Telescopium at http://localhost:3001. [Development](docs/development.md) has the details.

Telescopium supports the browsers in [Baseline Widely available](https://web.dev/baseline): Chrome, Edge, Firefox and Safari released in about the last two and a half years.

## Why?

Reading what is on an NGSI-LD broker usually means writing query URLs by hand, sending them with a tool such as curl, and reading the JSON-LD that comes back. Every attribute is wrapped in its own object with a type, a value and metadata, so even a small entity is hard to scan, and comparing many entities of one type is harder still.

Telescopium turns this into a form and a grid. It builds valid queries from what you pick, still lets you type any query the standard allows, and shows every attribute type the standard defines in a readable form.

## What it does

The query builder covers entity types, entity ids or an id pattern, conditions built from attributes and operators, attribute existence, the attributes to show or hide, and a geographic circle with preset locations. The text mode accepts any Query Entities parameter of NGSI-LD; parameters the builder doesn't model are sent to the broker as typed. Queries can be saved on the broker, loaded, run, updated and deleted.

The grid lists the matching entities with a column per attribute, a column chooser and filters per column, and an option to include the system attributes `createdAt` and `modifiedAt`. The details panel shows the selected entity's attributes with their type, value, unit, dataset id and timestamps, sub-attributes and the instances of multi-instance attributes as child rows, and its raw JSON-LD in the normalized, concise or simplified format.

Several brokers can be added, each with its own JSON-LD context. The configuration of the container is read when it starts, so one image serves any broker.

## Known limitations

- Tested against Scorpio 6.0.1 only.
- Only the first page the broker returns is shown, 50 entities on Scorpio, and the count in the status bar is the number of entities loaded, not the number of matches. Narrow the query, or set `limit` and `offset` in the text mode.
- Sorting and the filters per column apply to the loaded entities only.
- The builder guesses whether an attribute is a Property or a Relationship from the broker's type list, and may offer Relationships with the operators of a Property.
- The builder draws only a circle; other geometries and relations can be typed in the text mode.
- No temporal queries, no map, and no live updates.
- Telescopium only reads entities. The only thing it writes to a broker is its saved queries.
- Telescopium has no logins. Anyone who can open it can read what the broker allows and change the saved queries. Run it, and the broker, behind a reverse proxy that authenticates users.
- The default broker from the container's configuration applies on first load only; after that, the list of brokers in the browser is used.
- Scorpio itself rejects or ignores some valid queries: a `q` with a top-level `|` (Telescopium adds brackets), `!attr` returns an error, ranges `a..b` are rejected, `orderBy` ignores `;desc`, and `format=concise` fails for entities with multi-instance attributes.

## Documentation

The [documentation](https://vela-tools.github.io/telescopium/) covers running Telescopium, every screen, the NGSI-LD query parameters it supports and the roadmap. More product information is available at [velacontext.com](https://velacontext.com).

## Editions

Telescopium is open core. This repository contains the FOSS edition, which is complete on its own: it browses, filters and queries the entities of the brokers you add, and saves queries on them, without a licence key, account, or call-home check.

Everything released in the FOSS edition remains in it permanently. Features released here will not later move to Pro or Hub, and they will not be withdrawn to create an upgrade path.

Pro adds a commercial licence, priority support and an SLA. Hub runs Telescopium fully managed as part of [Vela Context Data Hub](https://velacontext.com).

For Pro and Hub, see [velacontext.com](https://velacontext.com).

## Sovereignty

Telescopium reads standard ETSI NGSI-LD entities from the broker you choose and keeps nothing of its own: saved queries live on your broker, and the list of brokers lives in your browser. Telescopium runs on your own machines under the [European Union Public Licence v. 1.2](https://eupl.eu/) (`EUPL-1.2`), without an account, licence key, or telemetry.

SenLab's full position on ownership, export, and reversibility is at [velacontext.com/sovereignty](https://velacontext.com/sovereignty).

## Contributing

Telescopium is not accepting external source-code contributions right now. Bug reports, feature requests, and documentation feedback are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

Never report a security vulnerability through a public issue. Follow the [Telescopium security policy](https://github.com/vela-tools/telescopium/security/policy) instead.

## Community

- Issues: [GitHub Issues](../../issues)
- Discussions: [GitHub Discussions](../../discussions)
- Newsletter: [velacontext.com/newsletter](https://velacontext.com/newsletter)
- General contact: info@senlab.io
- Security: [private vulnerability reporting](https://github.com/vela-tools/telescopium/security/advisories/new), see the [security policy](https://github.com/vela-tools/telescopium/security/policy)
- Code of conduct: [Contributor Covenant](https://github.com/vela-tools/telescopium?tab=coc-ov-file)

## License

Telescopium is licensed under the [European Union Public Licence v. 1.2](LICENSE.md) (EUPL-1.2). The full licence text in all EU languages and additional information are available at [eupl.eu](https://eupl.eu/).

## About

Telescopium is part of Vela Tools, an open-core infrastructure project for the NGSI-LD ecosystem. SenLab d.o.o. builds it in Ljubljana, Slovenia. Learn more at [velacontext.com](https://velacontext.com).
