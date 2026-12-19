import test from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { menuPages, pages, description as homeDescription } from '../content.js';

const exec = promisify(execFile);
const sourceRoot = new URL('../', import.meta.url);

test('every page loads one complete release, and a playback-only update changes all asset addresses', async t => {
  const root = await mkdtemp(join(tmpdir(), 'strikeout-build-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  for (const file of ['package.json', 'scripts', 'assets', 'index.html', 'mobile-preview.html', 'note.html', 'app.js', 'media.js', 'stream.js', 'content.js', 'pages.js', 'metadata.js', 'viewport.js', 'styles.css', 'mobile.css', 'pages.css', 'measurement.js']) {
    await cp(new URL(file, sourceRoot), join(root, file), { recursive: true });
  }
  async function build() {
    await exec(process.execPath, ['scripts/build.mjs'], { cwd: root });
    const { release } = JSON.parse(await readFile(join(root, 'dist/release.json'), 'utf8'));
    for (const page of (await readdir(join(root, 'dist'))).filter(file => file.endsWith('.html'))) {
      const html = await readFile(join(root, 'dist', page), 'utf8');
      assert.doesNotMatch(html, /strikeout-sky-portrait|open the FORMAL archive/, page);
      assert.match(html, /<html\b[^>]*\btranslate="no"/, page);
      assert.ok(html.split('</head>')[0].includes('<meta name="google" content="notranslate">'), page);
      assert.ok(html.includes(`<meta name="strikeout-release" content="${release}">`), page);
      if (page === 'mobile-preview.html') {
        assert.ok(html.includes("frame.src = '/ghosts'"));
        assert.ok(!html.includes('data-mobile-preview'));
        continue;
      }
      const note = menuPages.find(entry => page === `${entry.slug}.html`);
      const assets = ['styles.css', 'mobile.css', 'pages.css', 'measurement.js'];
      if (note) {
        const noteDir = `/releases/${release}/assets/notes/`;
        assert.doesNotMatch(html, /\/assets\/notes\//, page);
        assert.ok(html.includes(`<body data-page="${note.slug}" data-note>`), page);
        if (note.scenery) {
          assert.doesNotMatch(html, /name="theme-color"/);
          if (note.scenery.pattern) {
            assert.ok(html.includes(`background-image: url('${note.scenery.pattern}')`), page);
            assert.ok((await readFile(join(root, 'dist', note.scenery.pattern))).length > 0);
            assert.ok((await readFile(join(root, 'dist/styles.css'), 'utf8')).includes(note.scenery.pattern));
          } else {
            assert.ok(html.includes(`src="${note.scenery.image}"`), page);
          }
        } else {
          assert.ok(html.includes(`<meta name="theme-color" content="${note.backgroundColor}">`), page);
        }
        assert.ok(html.includes(`style="--note-color: ${note.backgroundColor}"`), page);
        assert.doesNotMatch(html, /<iframe|Coming soon/i);
        assert.deepEqual([...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map(m => m[1]), [`/releases/${release}/viewport.js`, `/releases/${release}/measurement.js`]);
        const art = note.art || note.slug;
        const file = art + '.svg';
        const about = note.slug === 'about';
        const desktop = noteDir + (about ? 'about-desktop.svg' : file);
        const mobile = about || note.note.site ? noteDir + art + '-mobile.svg' : undefined;
        const picture = html.match(/<div class="note-drawing">\s*<picture>(.*?)<\/picture>/s)?.[1];
        assert.ok(picture?.includes('<img '), page);
        assert.equal(picture.includes('<source '), Boolean(mobile), page);
        const embedded = [...picture.matchAll(/(?:srcset|src)="data:image\/svg\+xml;base64,([^"]+)"/g)];
        const expected = mobile ? [mobile, desktop] : [desktop];
        assert.equal(embedded.length, expected.length, page);
        for (const [i, asset] of expected.entries()) {
          const bytes = await readFile(join(root, 'dist', asset));
          assert.ok(bytes.equals(Buffer.from(embedded[i][1], 'base64')), asset);
        }
        assert.equal(html.includes('class="about-wordmark" href="/" aria-label="STRIKEOUT home"'), about);
        const drawing = await readFile(join(root, 'assets/notes', file), 'utf8');
        assert.equal(await readFile(join(root, 'dist', noteDir, file), 'utf8'), drawing);
        assert.equal(await readFile(join(root, 'dist/assets/notes', file), 'utf8'), drawing);
        for (const variant of about ? [desktop, mobile] : mobile ? [mobile] : []) {
          const layout = await readFile(join(root, 'dist', variant), 'utf8');
          const paths = svg => [...svg.matchAll(/ d="([^"]+)"/g)].map(m => m[1]);
          assert.deepEqual(paths(layout), paths(drawing));
          if (about) {
            assert.match(layout, /id="strikeout"/);
            assert.match(layout, /<\/g>\s*<path id="summer" transform="translate\(-7 22\) rotate\(4 327 719\.5\)/);
            assert.match(layout, variant === mobile ? /<g stroke-width="0\.9">/ : /<g transform="translate\(0 10\)">/);
            for (const id of ['venture-development', 'ecosystem']) {
              assert.match(layout, new RegExp(`id="${id}" transform="[^"]*scale\\(1\\.15\\)`));
            }
          } else {
            assert.match(layout, /id="address" transform="translate\(0 \d+\)/);
          }
        }
      } else {
        assert.doesNotMatch(html, /data:image\/svg\+xml;base64,/, page);
        assets.push('app.js');
      }
      for (const asset of assets) {
        assert.ok(html.includes(`/releases/${release}/${asset}`), `${page}: ${asset}`);
        assert.ok(!html.includes(`"/${asset}"`), `${page}: unversioned ${asset}`);
      }
    }
    for (const file of ['app.js', 'media.js', 'stream.js', 'content.js', 'pages.js', 'metadata.js', 'viewport.js', 'styles.css', 'mobile.css', 'pages.css', 'measurement.js']) {
      assert.equal(await readFile(join(root, 'dist/releases', release, file), 'utf8'), await readFile(join(root, file), 'utf8'));
    }
    const app = await readFile(join(root, 'dist/releases', release, 'app.js'), 'utf8');
    for (const [, file] of app.matchAll(/from '\.\/(.*?)'/g)) {
      await readFile(join(root, 'dist/releases', release, file));
    }
    return release;
  }
  const first = await build();
  for (const [slug, title] of [['studios', 'Studios'], ['service', 'Service'], ['catalog', 'Catalog']]) {
    const html = await readFile(join(root, 'dist', `${slug}.html`), 'utf8');
    assert.ok(html.includes(`<title>${title} - STRIKEOUT</title>`));
    assert.ok(html.includes(`<body data-page="${slug}"`), 'the page theme is available before JavaScript runs');
  }
  const sitemap = await readFile(join(root, 'dist/sitemap.xml'), 'utf8');
  assert.match(await readFile(join(root, 'dist/robots.txt'), 'utf8'), /Sitemap: https:\/\/www.strikeout.us\/sitemap.xml/);
  const routes = ['home', 'ghosts', 'catalog', 'studios', 'service', 'dopo', 'formal', 'about', 'network'];
  assert.equal(sitemap.match(/<loc>/g).length, routes.length);
  assert.doesNotMatch(sitemap, /\/home/);
  const descriptions = Object.fromEntries(pages.map(page => [page.slug, page.description ?? homeDescription]));
  for (const slug of ['catalog', 'studios', 'service', 'dopo', 'formal', 'about']) {
    assert.equal(descriptions[slug], 'An independent holding company based in Milan, IT.');
  }
  for (const slug of routes) {
    const html = await readFile(join(root, 'dist', slug + '.html'), 'utf8');
    const url = 'https://www.strikeout.us/' + (slug === 'home' ? '' : slug);
    assert.ok(sitemap.includes(`<loc>${url}</loc>`));
    assert.ok(html.includes(`<link rel="canonical" href="${url}">`));
    assert.ok(html.includes(`<meta property="og:url" content="${url}">`));
    assert.match(html, /<meta name="robots" content="index, follow">/);
    const description = descriptions[slug];
    for (const field of ['name="description"', 'property="og:description"', 'name="twitter:description"']) {
      assert.ok(html.includes(`<meta ${field} content="${description}">`), slug);
    }
    assert.doesNotMatch(html, /href="[^"]*\/home"/);
    assert.match(html, /<meta property="og:image" content="https:\/\/www.strikeout.us\/assets\/strikeout-s.png">/);
    assert.doesNotMatch(html, /noindex|nofollow|{{/);
  }
  const home = await readFile(join(root, 'dist/index.html'), 'utf8');
  assert.equal(await readFile(join(root, 'dist/home.html'), 'utf8'), home);
  assert.match(home, /href="\/ghosts"/);
  assert.match(await readFile(join(root, 'dist/ghosts.html'), 'utf8'), /class="site-logo" href="\/"/);
  assert.match(await readFile(join(root, 'dist/ghosts.html'), 'utf8'), /data-view="video"/);
  assert.match(await readFile(join(root, 'dist/catalog.html'), 'utf8'), /data-view="catalog"/);
  assert.ok(home.includes('src="/assets/strikeout-sky.jpg"'));
  for (const slug of ['ghosts','catalog']) {
    const body = await readFile(join(root, 'dist', slug + '.html'), 'utf8');
    assert.match(body, /<img class="film-poster"/);
    assert.doesNotMatch(body, /href="[^"]*\.mp4|film-fallback/i);
    assert.ok(body.includes('<form action="' + (slug === 'ghosts' ? '/catalog' : '/ghosts') + '"'));
    assert.doesNotMatch(body, /fallback-switch/);
    assert.doesNotMatch(body, /<video/);
  }
  assert.equal(await build(), first, 'unchanged builds keep the same addresses');
  const mediaPath = join(root, 'media.js');
  await writeFile(mediaPath, `${await readFile(mediaPath, 'utf8')}\n// Changed playback release.\n`);
  const second = await build();
  assert.notEqual(second, first, 'an imported module change must invalidate the entry module too');
});
