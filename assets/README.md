# Assets directory

Put locally owned game assets here. Suggested structure:
- image/ — sprites, backgrounds, UI art
- sound/ — sound effects and music
- css/ — optional imported legacy styles
- path_data/ — locally stored stage paths

The current playable build uses procedural canvas graphics and makes no remote asset requests. Original CDN references are centralized in src/config/urls.js.