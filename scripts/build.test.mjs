import test from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { menuPages } from '../content.js';
import { noteMarkup } from '../pages.js';

const exec = promisify(execFile);
const sourceRoot = new URL('../', import.meta.url);

test('every page loads one complete release, and a playback-only update changes all asset addresses', async t => {
  const root = await mkdtemp(join(tmpdir(), 'strikeout-build-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  for (const file of ['package.json', 'scripts', 'assets', 'index.html', 'mobile-preview.html', 'note.html', 'app.js', 'media.js', 'content.js', 'pages.js', 'viewport.js', 'styles.css', 'mobile.css', 'pages.css']) {
    await cp(new URL(file, sourceRoot), join(root, file), { recursive: true });
  }
  async function build() {
    await exec(process.execPath, ['scripts/build.mjs'], { cwd: root });
    const { release } = JSON.parse(await readFile(join(root, 'dist/release.json'), 'utf8'));
    for (const page of (await readdir(join(root, 'dist'))).filter(file => file.endsWith('.html'))) {
      const html = await readFile(join(root, 'dist', page), 'utf8');
      assert.ok(html.includes(`<meta name="strikeout-release" content="${release}">`), page);
      if (page === 'mobile-preview.html') {
        assert.ok(html.includes("frame.src = '/#video'"));
        assert.ok(!html.includes('data-mobile-preview'));
        continue;
      }
      const note = menuPages.find(entry => page === `${entry.slug}.html`);
      const assets = ['styles.css', 'mobile.css', 'pages.css'];
      if (note) {
        const noteDir = `/releases/${release}/assets/notes/`;
        assert.ok(html.includes(noteMarkup(note, noteDir)), page);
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
        assert.deepEqual([...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map(m => m[1]), [`/releases/${release}/viewport.js`]);
        const artFiles = [`${note.slug}.svg`, `${note.slug}-continuation.svg`, `${note.note.closing.art}.svg`];
        const images = [...html.matchAll(/<img [^>]*src="([^"]+\.svg)"/g)].map(match => match[1]);
        assert.deepEqual(images, artFiles.map(file => noteDir + file), page);
        for (const file of artFiles) {
          assert.equal(await readFile(join(root, 'dist', noteDir, file), 'utf8'),
            await readFile(join(root, 'assets/notes', file), 'utf8'));
        }
      } else {
        assets.push('app.js');
      }
      for (const asset of assets) {
        assert.ok(html.includes(`/releases/${release}/${asset}`), `${page}: ${asset}`);
        assert.ok(!html.includes(`"/${asset}"`), `${page}: unversioned ${asset}`);
      }
    }
    for (const file of ['app.js', 'media.js', 'content.js', 'pages.js', 'viewport.js', 'styles.css', 'mobile.css', 'pages.css']) {
      assert.equal(await readFile(join(root, 'dist/releases', release, file), 'utf8'), await readFile(join(root, file), 'utf8'));
    }
    const app = await readFile(join(root, 'dist/releases', release, 'app.js'), 'utf8');
    for (const [, file] of app.matchAll(/from '\.\/(.*?)'/g)) {
      await readFile(join(root, 'dist/releases', release, file));
    }
    return release;
  }
  const first = await build();
  for (const [slug, title] of [['ssc', 'Service'], ['catalog', 'Catalog']]) {
    const html = await readFile(join(root, 'dist', `${slug}.html`), 'utf8');
    assert.ok(html.includes(`<title>${title} — Strikeout</title>`));
    assert.ok(html.includes(`<body data-page="${slug}"`), 'the page theme is available before JavaScript runs');
  }
  assert.equal(await build(), first, 'unchanged builds keep the same addresses');
  const mediaPath = join(root, 'media.js');
  await writeFile(mediaPath, `${await readFile(mediaPath, 'utf8')}\n// Changed playback release.\n`);
  const second = await build();
  assert.notEqual(second, first, 'an imported module change must invalidate the entry module too');
});
