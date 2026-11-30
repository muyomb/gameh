# GameH — Offline Tower Defence

A self-contained, offline-first tower-defence rebuild starter. It does not connect to PvP, guilds, matchmaking, accounts, payments, analytics, or game servers.

## Run
Serve this folder with any static HTTP server and open `index.html`. ES modules generally require HTTP(S), not `file://`. Once loaded, gameplay and saves work without a network connection.

## Controls
- Select a tower, then click a build tile.
- Start Wave to spawn enemies.
- Pause/resume and change simulation speed.
- Saves are local to this browser/device.

## Architecture
- `src/config/urls.js`: the single source of truth for original CDN references and local asset paths.
- `src/core`: persistence, sessions, logging and event dispatch.
- `src/game`: simulation entities and game rules.
- `src/ui`: canvas rendering and DOM controls.

## Offline and original assets
The original archive supplied for this rebuild contains the engine/configuration scripts but does not include the original image, sound, CSS and supporting JavaScript directories referenced by the original HTML. The original CDN URL is recorded in `src/config/urls.js`; remote loading is deliberately disabled. Place legally obtained assets under `assets/` and map them in that file to keep the game fully offline.

The repository includes a Node.js built-in test suite (`npm test`) and a GitHub Actions workflow. The initial CI run passed. This repository currently provides a playable, modular offline tower-defence implementation. It is not yet a verified 1:1 port of every original GTD hero, tower, stage, effect, quest or progression mechanic. The original minified engine is not silently represented as converted source.
