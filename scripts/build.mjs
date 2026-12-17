import { mkdir, copyFile, cp, readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { basename } from 'node:path';
import { pages, notFound } from '../content.js';
import { metadata, pageUrl, site } from '../metadata.js';
import { entranceMarkup, experienceMarkup, noteMarkup } from '../pages.js';
import { mobileNote } from './mobile-notes.mjs';

const runtimeFiles = ['app.js', 'media.js', 'content.js', 'pages.js', 'metadata.js', 'viewport.js', 'styles.css', 'mobile.css', 'pages.css'];
const noteAssets = (await readdir('assets/notes')).filter(file => file.endsWith('.svg')).sort().map(file => `assets/notes/${file}`);
const sourceFiles = [...runtimeFiles, 'index.html', 'mobile-preview.html', 'note.html', ...noteAssets];
const sources = new Map(await Promise.all(sourceFiles.map(async file => [file, await readFile(file, 'utf8')])));
const mobileAssets = [];
for (const file of noteAssets) {
  const mobile = mobileNote(basename(file, '.svg'), sources.get(file));
  if (mobile) {
    const variant = file.replace('.svg', '-mobile.svg');
    sources.set(variant, mobile);
    mobileAssets.push(variant);
  }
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
for (const file of mobileAssets) {
  await writeFile(`dist${releasePath}/${file}`, sources.get(file));
  await writeFile(`dist/${file}`, sources.get(file));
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
        .replace('{{theme}}', page.scenery ? '' : `<meta name="theme-color" content="${page.backgroundColor}">`)
        .replace('{{note}}', () => noteMarkup(page, `${releasePath}/assets/notes/`))
    : html.replace('{{content}}', () => {
        if (page.slug === 'home') return entranceMarkup;
        if (page.view) return experienceMarkup(page.view);
        // Keep the desktop-only network iframe out of mobile requests.
        return `<h1 class="sr-only">${page.title}</h1>`;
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
