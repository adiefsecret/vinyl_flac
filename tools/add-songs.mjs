// Turns the FLAC files in ./flac into web-ready songs in ./songs and rewrites songs/playlist.json.
// Run from the repo root: node tools/add-songs.mjs      (needs Node 18+ and ffmpeg)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, basename } from 'node:path';

const IN = 'flac', OUT = 'songs';
if (!existsSync(IN)) { console.error('Make a folder called "flac" in the repo root and put your .flac files in it.'); process.exit(1); }
mkdirSync(OUT, { recursive: true });
const files = readdirSync(IN, { recursive: true }).map(String).filter(f => /\.flac$/i.test(f)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
if (!files.length) { console.error('No .flac files found in ./flac'); process.exit(1); }

const used = new Set(), list = [];
for (const f of files) {
  const src = join(IN, f);
  const info = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_format', '-show_streams', '-of', 'json', src], { encoding: 'utf8' }));
  const tag = Object.fromEntries(Object.entries(info.format.tags ?? {}).map(([k, v]) => [k.toLowerCase(), v]));
  const name = basename(f).replace(/\.flac$/i, '');
  const stem = name.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'song';
  let slug = stem; for (let n = 2; used.has(slug); n++) slug = `${stem}-${n}`;
  used.add(slug);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-map', '0:a:0', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '320k', join(OUT, slug + '.mp3')]);
  let cover = null;
  if (info.streams.some(s => s.codec_type === 'video')) {
    cover = slug + '.jpg';
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-map', '0:v:0', '-frames:v', '1', '-vf', 'scale=400:-2', join(OUT, cover)]);
  }
  list.push({ file: slug + '.mp3', cover, title: tag.title ?? name, artist: tag.artist ?? 'Unknown artist', album: tag.album ?? 'Loose records',
    albumArtist: tag.album_artist ?? tag.albumartist ?? tag.artist ?? '', no: parseInt(tag.track ?? tag.tracknumber) || 0, disc: parseInt(tag.disc) || 1,
    duration: Math.round(+info.format.duration), kind: 'MP3 320 kbps' });
  console.log('added', list.at(-1).title);
}
const keep = new Set(list.flatMap(t => [t.file, t.cover]));
for (const f of readdirSync(OUT)) if (/\.(mp3|jpg)$/.test(f) && !keep.has(f)) { rmSync(join(OUT, f)); console.log('removed old', f); }
writeFileSync(join(OUT, 'playlist.json'), JSON.stringify(list, null, 2) + '\n');
console.log(`Done: ${list.length} song(s) in ${OUT}/`);
