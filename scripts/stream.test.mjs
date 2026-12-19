import test from 'node:test';
import assert from 'node:assert/strict';
import { attachSource, preferCompact } from '../stream.js';

const film = { url: '/full.mp4', compactUrl: '/small.mp4' };

test('only opt into a compact start for constrained connections or data saver', () => {
  for (const connection of [undefined, {}, {downlink: 0}, {downlink: 10, effectiveType: '4g'}]) {
    assert.equal(preferCompact(connection), false);
  }
  for (const connection of [{saveData: true}, {effectiveType: '2g'}, {effectiveType: '3g'}, {downlink: 3}]) {
    assert.equal(preferCompact(connection), true);
  }
});

test('one file works independently of the connection API', () => {
  const video = {};
  attachSource(video, {url: film.url}, assert.fail);
  assert.equal(video.src, film.url);
});

test('only a sustained stall switches streams and preserves the exact playhead', t => {
  const video = Object.assign(new EventTarget(), { currentTime: 0, readyState: 2 });
  const calls = [];
  let tick;
  t.mock.method(globalThis, 'setTimeout', (callback, ms) => {
    assert.equal(ms, 3500);
    tick = callback;
    return 1;
  });
  t.mock.method(globalThis, 'clearTimeout', () => { tick = null; });
  const send = type => video.dispatchEvent(new Event(type));
  const stop = attachSource(video, film, time => calls.push(time));
  send('waiting');
  assert.equal(tick, undefined);
  video.currentTime = 27.1;
  for (const event of ['playing','pause','seeking','error','ended']) {
    send('waiting');
    assert.equal(typeof tick, 'function');
    send(event);
    assert.equal(tick, null);
  }
  send('waiting');
  video.readyState = 4;
  tick();
  assert.equal(video.src, film.url);
  video.readyState = 2;
  send('waiting');
  tick();
  assert.equal(video.src, film.compactUrl);
  assert.deepEqual(calls, [27.1]);
  tick = null;
  send('waiting');
  assert.equal(tick, null);
  stop();
});

test('leaving the film cancels any in-flight switch', t => {
  const video = Object.assign(new EventTarget(), { currentTime: 15, readyState: 2 });
  let active;
  t.mock.method(globalThis, 'setTimeout', () => { active = true; return 1; });
  t.mock.method(globalThis, 'clearTimeout', () => { active = false; });
  const stop = attachSource(video, film, assert.fail);
  video.dispatchEvent(new Event('waiting'));
  assert.ok(active);
  stop();
  video.dispatchEvent(new Event('waiting'));
  assert.equal(active, false);
});
