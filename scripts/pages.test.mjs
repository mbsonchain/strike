import test from 'node:test';
import assert from 'node:assert/strict';
import {noteMarkup, pageMarkup} from '../pages.js';
import {menuPages} from '../content.js';

test('the three handwritten web addresses and About home link work in the static markup', () => {
  const domains = {service: 'studentservicecorp.org', dopo: 'getdopo.com', formal: 'desertformal.com'};
  for (const page of menuPages) {
    const html = noteMarkup(page, file => file);
    const links = [...html.matchAll(/<a class="note-site" href="([^"]+)" target="_blank" rel="noopener"><span class="sr-only">([^ ]+) \(opens in a new tab\)<\/span><\/a>/g)];
    assert.deepEqual(links.map(m => [m[1], m[2]]), domains[page.slug] ? [[`https://${domains[page.slug]}/`, domains[page.slug]]] : []);
    assert.equal((html.match(/<img [^>]+\.svg"/g) || []).length, 1, page.slug);
    assert.match(html, /href="\/catalog"/);
    assert.equal(html.includes('<a class="about-wordmark" href="/" aria-label="STRIKEOUT home">'), page.slug === 'about');
  }
});

test('desktop catalog loads the live source; mobile shows its notice without an iframe request', () => {
  const page = {slug: 'network'};
  const desktop = pageMarkup(page, '', false);
  assert.match(desktop, /<iframe[^>]+src="https:\/\/desertformal\.com\/embed\/network"/);
  assert.equal((desktop.match(/<details /g) || []).length, 6);
  const mobile = pageMarkup(page, '', true);
  assert.match(mobile, />404<\/h1>/);
  assert.match(mobile, /catalog available on desktop only/);
  assert.doesNotMatch(mobile, /<iframe|desertformal\.com|<details/);
  assert.match(mobile, /href="\/catalog"/);
});
