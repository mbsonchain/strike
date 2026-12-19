import { mkdir, copyFile, cp, readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { pages, notFound } from '../content.js';
import { metadata, pageUrl, site } from '../metadata.js';
import { entranceMarkup, experienceMarkup, noteMarkup } from '../pages.js';

const runtimeFiles = ['app.js', 'media.js', 'stream.js', 'captions.js', 'content.js', 'pages.js', 'metadata.js', 'viewport.js', 'styles.css', 'mobile.css', 'pages.css', 'measurement.js'];
const noteAssets = (await readdir('assets/notes')).filter(file => file.endsWith('.svg')).sort().map(file => `assets/notes/${file}`);
const sourceFiles = [...runtimeFiles, 'index.html', 'mobile-preview.html', 'note.html', ...noteAssets];
const sources = new Map(await Promise.all(sourceFiles.map(async file => [file, await readFile(file, 'utf8')])));
// Compose alternate layouts from the original strokes without resampling the drawings.
const layouts = new Map();
for (const file of noteAssets) {
  const svg = sources.get(file);
  if (file === 'assets/notes/about.svg') {
    // Keep the original handwriting. Extend the sheet beneath the list so no ink is cropped.
    const [x, y, w, h] = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
    const gap = 22;
    const sheet = svg
      .replace(`height="${h}"`, `height="${h + gap}"`)
      .replace(/viewBox="[^"]+"/, `viewBox="${x} ${y} ${w} ${h + gap}"`);
    // Scale each line from its left edge so the first word keeps its margin.
    const about = sheet
      .replace('id="venture-development" transform="', 'id="venture-development" transform="translate(94.5 389) scale(1.15) translate(-94.5 -389) ')
      .replace('id="ecosystem" transform="', 'id="ecosystem" transform="translate(218.5 428.5) scale(1.15) translate(-218.5 -428.5) ')
      .replace('<path id="summer" transform="', `</g>\n  <path id="summer" transform="translate(-7 ${gap}) rotate(4 327 719.5) `);
    // Keep SUMMER outside the upper drawing's weight and position adjustments.
    const title = '<path id="strikeout"';
    layouts.set('assets/notes/about-mobile.svg', about.replace(title, `<g stroke-width="0.9">\n  ${title}`));
    layouts.set('assets/notes/about-desktop.svg', about.replace(title, `<g transform="translate(0 10)">\n  ${title}`));
  } else if (svg.includes('id="address"')) {
    // Add 5% below the text and move the address into that space.
    const [x, y, w, h] = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
    const gap = Math.round(h * .05);
    layouts.set(file.replace('.svg', '-mobile.svg'), svg
      .replace(`height="${h}"`, `height="${h + gap}"`)
      .replace(/viewBox="[^"]+"/, `viewBox="${x} ${y} ${w} ${h + gap}"`)
      .replace('id="description" transform="', 'id="description" transform="translate(0 -5) ')
      .replace('id="address" transform="', `id="address" transform="translate(0 ${gap}) `));
  }
}
for (const [file, svg] of layouts) sources.set(file, svg);
// Ship the exact responsive drawings in their own page. A tab can outlive a deployment.
function drawingUrl(file) {
  const svg = sources.get('assets/notes/' + file);
  if (!svg) throw new Error(`Missing drawing: ${file}`);
  return 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');
}
const hash = createHash('sha256');
for (const [file, source] of sources) hash.update(file).update('\0').update(source).update('\0');
const release = hash.digest('hex').slice(0, 16);
const releasePath = `/releases/${release}`;
await mkdir(`dist${releasePath}`, { recursive: true });
for (const file of runtimeFiles) {
  await writeFile(`dist${releasePath}/${file}`, sources.get(file));
  // Keep older open pages' root-level module URLs working during updates.
  await copyFile(file, `dist/${file}`);
}
await cp('assets', 'dist/assets', { recursive: true });
await cp('assets/notes', `dist${releasePath}/assets/notes`, { recursive: true });
for (const [file, svg] of layouts) {
  await writeFile(`dist${releasePath}/${file}`, svg);
  await writeFile(`dist/${file}`, svg);
}
function versionHtml(html) {
  for (const file of runtimeFiles) html = html.replaceAll(`"/${file}"`, `"${releasePath}/${file}"`);
  return html.replace('<head>', `<head>\n  <meta name="strikeout-release" content="${release}">`);
}
const html = versionHtml(sources.get('index.html'));
const noteTemplate = versionHtml(sources.get('note.html'));
await writeFile('dist/mobile-preview.html', versionHtml(sources.get('mobile-preview.html')));
for (const page of [...pages, notFound]) {
  const pageHtml = (page.note
    ? noteTemplate.replaceAll('{{color}}', page.backgroundColor)
        .replace('{{wordmarkFont}}', '')
        .replace('{{theme}}', page.scenery ? '' : `<meta name="theme-color" content="${page.backgroundColor}">`)
        .replace('{{note}}', () => noteMarkup(page, drawingUrl))
    : html.replace('{{content}}', () => {
        if (page.slug === 'home') return entranceMarkup;
        if (page.view) return experienceMarkup(page.view);
        // Keep the desktop-only network iframe out of mobile requests.
        return `<section class="detail"><h1 class="sr-only">${page.title}</h1>
          <div class="catalog-unavailable-copy"><p><a href="${page.slug === 'network' ? 'https://desertformal.com/network/archive/all' : '/catalog'}">${page.slug === 'network' ? 'open the FORMAL archive ↗' : 'back to catalog'}</a></p></div></section>`;
      }))
    .replace('{{slug}}', page.slug)
    .replace('{{metadata}}', () => metadata(page));
  await writeFile(`dist/${page.slug}.html`, pageHtml);
  if (page.slug === 'home') await writeFile('dist/index.html', pageHtml);
}
const urls = pages.map(page => `  <url><loc>${pageUrl(page)}</loc></url>`).join('\n');
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`);
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);
await writeFile('dist/release.json', JSON.stringify({ release }) + '\n');
console.log(`Built STRIKEOUT release ${release} with ${pages.length} pages.`);
