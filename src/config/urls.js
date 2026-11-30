/**
 * Central URL registry. No module should hard-code an external URL.
 * Remote references are metadata only: OFFLINE mode never fetches them.
 */
export const URLS = Object.freeze({
  mode: "offline",
  allowRemoteAssets: false,
  original: Object.freeze({
    entry: "https://gtd-cdn.gamehollywood.com/GTD_service/index_gh.html",
    root: "https://gtd-cdn.gamehollywood.com/GTD_service/",
    images: "https://gtd-cdn.gamehollywood.com/GTD_service/image/",
    styles: "https://gtd-cdn.gamehollywood.com/GTD_service/css/",
    sounds: "https://gtd-cdn.gamehollywood.com/GTD_service/sound/",
    scripts: "https://gtd-cdn.gamehollywood.com/GTD_service/javascript/",
    pathData: "https://gtd-cdn.gamehollywood.com/GTD_service/javascript/path_data/"
  }),
  local: Object.freeze({
    root: "./",
    images: "./assets/image/",
    styles: "./assets/css/",
    sounds: "./assets/sound/",
    scripts: "./src/",
    pathData: "./assets/path_data/"
  })
});

export function assetURL(kind, path = "") {
  const base = URLS.local[kind];
  if (!base) throw new Error(`Unknown asset category: ${kind}`);
  return new URL(path.replace(/^\/+/, ""), new URL(base, document.baseURI)).href;
}
