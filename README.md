# Midnight vinyl player

A record player for FLAC in a midnight room: warm lamp, rain at the window, a sleepy cat, all in moving ASCII art. It is one static page with no build step.

## Host on Vercel

1. In Vercel, choose **Add New > Project** and import this repo.
2. Framework preset: **Other**. Leave the build command and output directory empty.
3. Deploy. Each push to `main` redeploys the site.

## Add your own songs for visitors

Needs Node 18+ and ffmpeg.

1. Make a folder called `flac` in the repo root and put your FLAC files in it. Git ignores this folder.
2. Run `node tools/add-songs.mjs`. It writes 320 kbps MP3s, covers and `songs/playlist.json`. Songs no longer in `flac/` are removed from `songs/`.
3. Commit the `songs` folder and push.

Only publish music you made, royalty-free tracks, or songs you have permission to stream.

## Visitors' own FLAC files

Visitors can add files or folders, or drop them on the page. The files are saved in their own browser (IndexedDB) and are never uploaded.

## Run locally

`python3 -m http.server 8000`, then open http://localhost:8000
