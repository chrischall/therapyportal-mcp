# Changelog

## [0.6.3](https://github.com/chrischall/therapyportal-mcp/compare/v0.6.2...v0.6.3) (2026-12-31)


### Bug Fixes

* **deps:** bump @chrischall/mcp-utils to 3.17.2 and fetchproxy to 3.10.1 ([#40](https://github.com/chrischall/therapyportal-mcp/issues/40)) ([ec8b3ad](https://github.com/chrischall/therapyportal-mcp/commit/ec8b3ad93bea968a69778de11bd4a79a4b688e50))
* **deps:** Bump @fetchproxy/server from 3.9.0 to 3.10.0 in the production-dependencies group ([#38](https://github.com/chrischall/therapyportal-mcp/issues/38)) ([1126479](https://github.com/chrischall/therapyportal-mcp/commit/11264792a82c2e881c95f45a74488e936bc59991))

## [0.6.2](https://github.com/chrischall/therapyportal-mcp/compare/v0.6.1...v0.6.2) (2026-12-23)


### Bug Fixes

* **deps:** bump @chrischall/mcp-utils to 3.17.1 ([#34](https://github.com/chrischall/therapyportal-mcp/issues/34)) ([82db194](https://github.com/chrischall/therapyportal-mcp/commit/82db1940a40cf2e427944245bbbd2b57e7488dd4))
* **deps:** bump the MCP SDK to 2.6.0 ([#36](https://github.com/chrischall/therapyportal-mcp/issues/36)) ([1309e65](https://github.com/chrischall/therapyportal-mcp/commit/1309e65b62f93c6248019bc75d16181dcbb1bcc0))

## [0.6.1](https://github.com/chrischall/therapyportal-mcp/compare/v0.6.0...v0.6.1) (2026-12-21)


### Bug Fixes

* **auth:** keep the sign-in across restarts instead of signing in each time ([#32](https://github.com/chrischall/therapyportal-mcp/issues/32)) ([ecf317d](https://github.com/chrischall/therapyportal-mcp/commit/ecf317d80f68f7499612b1301eaf41409975d8b5))

## [0.6.0](https://github.com/chrischall/therapyportal-mcp/compare/v0.5.0...v0.6.0) (2026-12-18)


### Features

* **appointments:** list therapy appointments for a range of days ([#31](https://github.com/chrischall/therapyportal-mcp/issues/31)) ([bb09c81](https://github.com/chrischall/therapyportal-mcp/commit/bb09c819aa63397356809e5bbc9e92ab4723c92e))


### Bug Fixes

* adopt mcp-utils 3.13 shared kit (brief view, mint hints, bridge port) ([#27](https://github.com/chrischall/therapyportal-mcp/issues/27)) ([fe5cbe4](https://github.com/chrischall/therapyportal-mcp/commit/fe5cbe4458ea1d30800f8f6b4b8c550ca0297c47))
* **deps:** Bump @modelcontextprotocol/server from 2.4.0 to 2.5.0 in the production-dependencies group across 1 directory ([#30](https://github.com/chrischall/therapyportal-mcp/issues/30)) ([784a2e5](https://github.com/chrischall/therapyportal-mcp/commit/784a2e5360db1b1c005a0b38f6b351722565408b))
* **deps:** Bump the production-dependencies group with 2 updates ([#19](https://github.com/chrischall/therapyportal-mcp/issues/19)) ([9575acf](https://github.com/chrischall/therapyportal-mcp/commit/9575acf0dd4bd667fbe4755f34f106b714e28470))
* **deps:** Bump the production-dependencies group with 2 updates ([#21](https://github.com/chrischall/therapyportal-mcp/issues/21)) ([77dc12c](https://github.com/chrischall/therapyportal-mcp/commit/77dc12c76d0d60b03fe42e9684bf1e6cabd9b632))
* **deps:** Bump the production-dependencies group with 2 updates ([#28](https://github.com/chrischall/therapyportal-mcp/issues/28)) ([430a846](https://github.com/chrischall/therapyportal-mcp/commit/430a846023d8b6d2ca69101aae6dfcde4554398b))

## [0.5.0](https://github.com/chrischall/therapyportal-mcp/compare/v0.4.1...v0.5.0) (2026-11-11)


### Features

* **messages:** write and read message bodies as Markdown ([#16](https://github.com/chrischall/therapyportal-mcp/issues/16)) ([1c2fbca](https://github.com/chrischall/therapyportal-mcp/commit/1c2fbca78c6d48eec0e074fc9318f0cd2d767b16))

## [0.4.1](https://github.com/chrischall/therapyportal-mcp/compare/v0.4.0...v0.4.1) (2026-11-07)


### Bug Fixes

* **deps:** upgrade @chrischall/mcp-utils to 3.7.2 so uploads carry only the file's bytes ([#14](https://github.com/chrischall/therapyportal-mcp/issues/14)) ([bc1b6a1](https://github.com/chrischall/therapyportal-mcp/commit/bc1b6a1bca16f652a23c5cd0e9f0264e11b3da31))

## [0.4.0](https://github.com/chrischall/therapyportal-mcp/compare/v0.3.1...v0.4.0) (2026-11-06)


### Features

* **uploads:** upload documents from hosted sessions via upload slots or inline base64 ([#12](https://github.com/chrischall/therapyportal-mcp/issues/12)) ([87b1c70](https://github.com/chrischall/therapyportal-mcp/commit/87b1c7065f1082980fad7e406617627e7ccb3965))

## [0.3.1](https://github.com/chrischall/therapyportal-mcp/compare/v0.3.0...v0.3.1) (2026-11-04)


### Bug Fixes

* **brief:** align the brief view with the fleet contract ([#9](https://github.com/chrischall/therapyportal-mcp/issues/9)) ([5408e31](https://github.com/chrischall/therapyportal-mcp/commit/5408e31a54d2c69d1ad0d0a30a05e736ee2cfa98))

## [0.3.0](https://github.com/chrischall/therapyportal-mcp/compare/v0.2.0...v0.3.0) (2026-11-04)


### Features

* context-group hints, a brief view and a client subject enum on appointments and paperwork ([#6](https://github.com/chrischall/therapyportal-mcp/issues/6)) ([67e155d](https://github.com/chrischall/therapyportal-mcp/commit/67e155da7341a4cc1907f81d4085eb8170ca39e4))

## [0.2.0](https://github.com/chrischall/therapyportal-mcp/compare/v0.1.0...v0.2.0) (2026-10-29)


### Features

* confirm-gated secure messages and document uploads ([#2](https://github.com/chrischall/therapyportal-mcp/issues/2)) ([9fffddd](https://github.com/chrischall/therapyportal-mcp/commit/9fffddd7439050a99b989d6d86068169d09d866c))


### Documentation

* describe the confirm-gated writes in plugin, marketplace and registry metadata ([#5](https://github.com/chrischall/therapyportal-mcp/issues/5)) ([ae612b5](https://github.com/chrischall/therapyportal-mcp/commit/ae612b5e38c24ba9450df0e7fad84ac9b6285154))

## 0.1.0 (2026-10-29)


### Features

* TherapyPortal (TherapyNotes client portal) MCP server ([0f1da50](https://github.com/chrischall/therapyportal-mcp/commit/0f1da508ac060818f0705f932a5a96bd774ddd46))
