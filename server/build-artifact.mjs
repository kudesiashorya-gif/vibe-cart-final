// Builds dist/vibe-cart.html: all four pages, the styles, the sample data and the shared script in ONE file.
// Use it where only a single file can be opened, such as a claude.ai artifact. Pages switch in place (#login, #checkout, #done).
// No dependencies. Run after any change:  node server/build-artifact.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = f => readFileSync(new URL(f, root), 'utf8');
const safe = js => js.replace(/<\/script/gi, '<\\/script'); // keep the inline scripts from closing early

const pages = ['index', 'login', 'checkout', 'done'];
const body = pages.map(p => {
  const html = read(p + '.html');
  const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  const js = blocks.at(-1)?.[1];
  if (!js || !js.includes('page({')) throw new Error(`${p}.html: no page script found`);
  return `${JSON.stringify(p)}:function(){${js}}`;
}).join(',\n');

const index = read('index.html');
const search = /<meta name="claude:search"[^>]*>/.exec(index)[0];
const out = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Vibe Cart</title>
${search}
<style>${read('assets/app.css')}</style>
</head>
<body>
<script>${safe(read('assets/fixtures.js'))}</script>
<script>window.VC_PAGES={
${safe(body)}};</script>
<script>${safe(read('assets/pricing.js'))}</script>
<script>${safe(read('assets/app.js'))}
{const k=location.hash.slice(1);go(VC_PAGES[k]?k:'index')}</script>
</body>
</html>
`;
mkdirSync(new URL('dist/', root), { recursive: true });
writeFileSync(new URL('dist/vibe-cart.html', root), out);
console.log(`Wrote dist/vibe-cart.html (${Math.round(out.length / 1024)} KB, ${pages.length} pages)`);

// dist/pricing.html: the delivery pricing model page (pricing.html) as one file, for the competition.
const pricing = read('pricing.html')
  .replace('<link rel="stylesheet" href="assets/app.css">', () => `<style>${read('assets/app.css')}</style>`)
  .replace('<script src="assets/pricing.js"></script>', () => `<script>${safe(read('assets/pricing.js'))}</script>`);
if (pricing.includes('src="assets/') || pricing.includes('href="assets/')) throw new Error('pricing.html: an asset was not inlined');
writeFileSync(new URL('dist/pricing.html', root), pricing);
console.log(`Wrote dist/pricing.html (${Math.round(pricing.length / 1024)} KB)`);
