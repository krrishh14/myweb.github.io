// node render.mjs            -> full film; node render.mjs 705-854 855-959 -> re-render only those frames, then re-encode
import {bundle} from '@remotion/bundler'; import {renderFrames, selectComposition} from '@remotion/renderer'; import {mkdirSync, readdirSync, renameSync} from 'node:fs'; import {execFileSync} from 'node:child_process';
const ranges = process.argv.slice(2).map((r) => r.split('-').map(Number)); if (!ranges.length) ranges.push([0, 1199]);
const browserExecutable = process.env.CHROME ?? null, chromiumOptions = {gl: process.env.GL ?? 'swangle'}; mkdirSync('build/frames', {recursive: true}); mkdirSync('out', {recursive: true});
const serveUrl = await bundle({entryPoint: 'src/index.tsx'}); const o = {serveUrl, browserExecutable, chromiumOptions, timeoutInMilliseconds: 120000, logLevel: 'error'};
const composition = await selectComposition({...o, id: 'TimeTest'}); const t0 = Date.now(); let n = 0;
for (const frameRange of ranges) await renderFrames({...o, composition, inputProps: {}, frameRange, outputDir: 'build/frames', imageFormat: 'jpeg', jpegQuality: 97, imageSequencePattern: 'f[frame].[ext]', concurrency: +(process.env.CONC ?? 4), muted: true, onStart: () => {}, onFrameUpdate: () => { if (++n % 60 === 0) console.log(n, ((Date.now() - t0) / 1000).toFixed(0) + 's'); }});
// Remotion pads to the widest frame in the range (f180 vs f0180): normalise so partial renders overwrite
for (const f of readdirSync('build/frames')) { const m = /^f(\d+)\.jpeg$/.exec(f); if (m && m[1].length < 4) renameSync(`build/frames/${f}`, `build/frames/f${m[1].padStart(4, '0')}.jpeg`); }
const have = readdirSync('build/frames').filter((f) => f.endsWith('.jpeg')).length; console.log('frames on disk', have); if (have !== 1200) process.exit(have ? 0 : 1);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '30', '-i', 'build/frames/f%04d.jpeg', '-i', 'public/mix.wav', '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-profile:v', 'high', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '256k', '-frames:v', '1200', '-movflags', '+faststart', 'out/time-test.mp4'], {stdio: 'inherit'});
console.log('done', ((Date.now() - t0) / 1000).toFixed(0) + 's'); process.exit(0);
