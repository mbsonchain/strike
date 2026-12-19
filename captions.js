// Attach a local track only after somebody opens the player. The CC control
// gets out of the picture during playback, and remains reachable with Tab.
export function addCaptions(frame, video, src) {
  const track = document.createElement('track');
  track.kind = 'captions';
  track.srclang = 'en';
  track.label = 'English';
  track.src = src;

  const cc = document.createElement('button');
  cc.className = 'film-cc';
  cc.type = 'button';
  cc.textContent = 'CC';
  cc.setAttribute('aria-label', 'English captions');
  cc.setAttribute('aria-keyshortcuts', 'C');
  cc.setAttribute('aria-pressed', 'false');

  let timer;
  function show() {
    cc.dataset.visible = '';
    clearTimeout(timer);
    timer = setTimeout(() => delete cc.dataset.visible, 2400);
  }
  function toggle() {
    if (cc.hidden) return;
    const enabled = track.track.mode !== 'showing';
    track.track.mode = enabled ? 'showing' : 'disabled';
    cc.setAttribute('aria-pressed', String(enabled));
    show();
  }
  function sync() {
    cc.setAttribute('aria-pressed', String(track.track.mode === 'showing'));
  }
  cc.addEventListener('click', toggle);
  track.addEventListener('error', () => { cc.hidden = true; });
  video.textTracks.addEventListener('change', sync);
  video.append(track);
  // Load the small local track with the film. Starting a track download on
  // the first tap can block playback controls in WebKit.
  if (track.track.mode === 'disabled') track.track.mode = 'hidden';
  frame.append(cc);
  frame.addEventListener('pointermove', show);
  frame.addEventListener('pointerdown', show);
  video.addEventListener('playing', show, {once: true});
  return {
    toggle,
    destroy() {
      clearTimeout(timer);
      video.textTracks.removeEventListener('change', sync);
      video.removeEventListener('playing', show);
      frame.removeEventListener('pointermove', show);
      frame.removeEventListener('pointerdown', show);
    },
  };
}
