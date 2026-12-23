// QA contact stills: node stills.mjs 12,60,300 [scale]
import {bundle} from '@remotion/bundler'; import {openBrowser, renderStill, selectComposition} from '@remotion/renderer'; import {mkdirSync} from 'node:fs';
const frames = process.argv[2].split(',').map(Number), scale = +(process.argv[3] ?? 0.5); mkdirSync('qa', {recursive: true});
const browserExecutable = process.env.CHROME ?? null, chromiumOptions = {gl: process.env.GL ?? 'swangle'};
const serveUrl = await bundle({entryPoint: 'src/index.tsx', enableCaching: true}); const browser = await openBrowser('chrome', {browserExecutable, chromiumOptions});
const o = {serveUrl, puppeteerInstance: browser, browserExecutable, chromiumOptions, timeoutInMilliseconds: 120000, onBrowserLog: (l) => l.type === 'error' && console.log('LOG', l.text.slice(0, 300))}; const composition = await selectComposition({...o, id: 'TimeTest'});
const q = [...frames]; await Promise.all([0, 1, 2].map(async () => { while (q.length) { const f = q.shift(), t = Date.now(); await renderStill({...o, composition, frame: f, output: `qa/f${String(f).padStart(4, '0')}.png`, scale}).catch((e) => console.log('ERR', f, e.message.slice(0, 500))); console.log(f, Date.now() - t, 'ms'); } })); await browser.close({silent: true}); process.exit(0);
