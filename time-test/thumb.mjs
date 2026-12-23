// Cover art: node thumb.mjs  ->  out/thumb-tall.png (1080x1920), out/thumb-wide.png (1280x720)
import {bundle} from '@remotion/bundler'; import {renderStill, selectComposition} from '@remotion/renderer';
const o = {serveUrl: await bundle({entryPoint: 'src/index.tsx', enableCaching: true}), browserExecutable: process.env.CHROME ?? null, chromiumOptions: {gl: process.env.GL ?? 'swangle'}, timeoutInMilliseconds: 120000};
for (const k of ['Tall', 'Wide']) await renderStill({...o, composition: await selectComposition({...o, id: `Thumb${k}`}), output: `out/thumb-${k.toLowerCase()}.png`});
process.exit(0);
