// Visual review: screenshots every screen at small/large iPhone, tablet and
// desktop widths, in light and dark, with the dev review fixture and empty data.
// Also asserts there is no horizontal overflow. Requires `npm run dev` running.
//   node scripts/review-screens.mjs [baseUrl]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');

const base = process.argv[2] ?? 'http://localhost:5173';
const out = new URL('../review-shots/', import.meta.url).pathname;
mkdirSync(out, { recursive: true });

const viewports = [
  ['iphone-se', 375, 667], ['iphone-15-pro-max', 430, 932], ['ipad', 820, 1180], ['desktop', 1440, 900],
];
const routes = ['/', '/planner', '/insights', '/more', '/m/transformation', '/m/running', '/m/finance', '/m/cooking', '/m/learning', '/design'];
const only = process.env.ONLY?.split(',');

const browser = await chromium.launch();
let failures = 0;
for (const [name, width, height] of viewports) {
  if (only && !only.includes(name)) continue;
  for (const theme of ['light', 'dark']) {
    const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, colorScheme: theme });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => { failures++; console.error(`[${name}/${theme}] page error:`, e.message); });
    for (const fixture of ['review', 'empty']) {
      for (const r of fixture === 'empty' ? ['/', '/insights'] : routes) {
        const sep = r.includes('?') ? '&' : '?';
        await page.goto(`${base}${r}${sep}fixture=${fixture}`, { waitUntil: 'networkidle' });
        await page.waitForTimeout(1100); // let entrance + ring animations settle
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        if (overflow > 0) { failures++; console.error(`[${name}/${theme}] ${r} horizontal overflow: ${overflow}px`); }
        const slug = `${name}-${theme}-${fixture}-${r.replace(/\//g, '_') || 'root'}`;
        await page.screenshot({ path: `${out}${slug}.png`, fullPage: true });
      }
    }
    await ctx.close();
  }
}
await browser.close();
console.log(failures ? `${failures} problem(s) found` : 'no overflow or runtime errors');
process.exit(failures ? 1 : 0);
