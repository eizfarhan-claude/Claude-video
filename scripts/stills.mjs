// Many stills from one bundle + one browser. usage: node scripts/stills.mjs <Comp> <outdir> <scale> <sec> [sec...]
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const [, , id, out, scale, ...ts] = process.argv;
const serveUrl = process.env.BUNDLE ?? await bundle({entryPoint: path.resolve('src/index.ts')});
const browserExecutable = process.env.CHROME || undefined;
const browser = await openBrowser('chrome', {browserExecutable});
const composition = await selectComposition({serveUrl, id, puppeteerInstance: browser});
const q = [...ts];
await Promise.all([0, 1, 2].map(async () => {
  for (let t; (t = q.shift()) !== undefined;) await renderStill({composition, serveUrl, puppeteerInstance: browser, scale: +scale, timeoutInMilliseconds: 120000,
    frame: Math.min(composition.durationInFrames - 1, Math.round(+t * 30)), output: `${out}/${String(Math.round(+t * 100)).padStart(6, '0')}.png`});
}));
await browser.close({silent: true}); console.log('stills', ts.length);
