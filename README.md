# GTA V Model Hashes

Search every GTA V vehicle, ped and prop model by name, label or hash. Each row shows the joaat hash as hex and as a signed 32-bit integer; click a value to copy it.

Site: https://gtav-model-hashes.airupt.dev

![Model hashes](docs/screenshot.png)

## Features

- 935 vehicles with display name, make, class and type.
- 1,118 peds with ped type.
- 153,553 props with the ytyp they come from and their approximate size.
- Search by model name, display name, hex hash (`0xB779A091`) or decimal hash (signed or unsigned).
- Filter by kind. The search and filter are kept in the URL.

## Data

The data is exported from a local GTA V install with [CodeWalker.Core](https://github.com/dexyfex/CodeWalker):

- vehicles from every `vehicles.meta`, with labels from the game text files
- peds from every `peds.meta`
- props from every archetype in every `.ytyp`, interiors excluded

Hashes are computed in the browser from the model names.

## Run

```sh
npm install
cp .env.example .env.local
npm run dev
```

`VITE_DATA_URL` points at the published data folder.

## Export and publish the data

Requires Windows, the .NET 11 SDK, [CodeWalker](https://github.com/dexyfex/CodeWalker) cloned next to this repo (`../CodeWalker`) and GTA V installed. Set `GTAV_DIR` if the game is not in the default Rockstar Launcher folder.

```sh
npm run export
node publish.mjs data stage gtav/model-hashes/v1/
node publish.mjs data stage gtav/model-hashes/v1/ go
```

`publish.mjs` writes every data file under a content-hashed name, plus an `index.json` that maps each name to its file. Without `go` it only reports what is new. With `go` it uploads the new files with a one-year immutable cache, then `index.json` last with a five-minute cache. R2 credentials come from `R2_ENDPOINT`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` and `R2_BUCKET`.

## Deploy

```sh
npm run deploy
```

Builds the site and deploys it as a Cloudflare Worker with static assets.

## License

MIT
