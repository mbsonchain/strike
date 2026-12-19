import { addCaptions } from './captions.js';
import { attachSource } from './stream.js';

// Older cached app modules may resolve this file through a release rewrite.
export { handleFilmShortcut as handleSoundShortcut };

export function handleFilmShortcut(event, controller, enabled) {
  if (!enabled || !controller || event.defaultPrevented) return;
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const playback = event.key === 'k' || event.key === 'K';
  const captions = event.key === 'c' || event.key === 'C';
  if (!captions && !playback && event.code !== 'Space' && event.key !== ' ') return;
  const control = event.target?.closest?.('button, a, input, textarea, select, summary, [contenteditable], [role="button"], [role="switch"]');
  if (control && !((playback || captions) && (control.matches?.('.film-sound') || control.matches?.('.film-cc') || control.matches?.('.view-switch[aria-checked="false"]')))) return;
  event.preventDefault();
  if (event.repeat) return;
  if (captions) controller.toggleCaptions?.();
  else if (playback) controller.togglePlayback();
  else controller.toggleSound();
}

export function mountFilm(frame, film) {
  const video = document.createElement('video');
  video.muted = true;
  video.defaultMuted = true;
  video.autoplay = true;
  video.loop = true;
  video.playsInline = true;
  video.controls = false;
  video.preload = 'auto';
  video.disablePictureInPicture = true;
  video.poster = film.poster || '';
  video.setAttribute('aria-label', film.title);

  // Keep the original artwork above any native play badge until the first frame plays.
  const poster = document.createElement(film.poster ? 'img' : 'span');
  poster.className = 'film-poster';
  poster.setAttribute('aria-hidden', 'true');
  if (film.poster) {
    poster.alt = '';
    poster.src = film.poster;
  }
  const sound = document.createElement('button');
  sound.className = 'film-sound';
  sound.type = 'button';
  sound.setAttribute('aria-keyshortcuts', 'K');
  const announcement = document.createElement('span');
  announcement.className = 'sr-only';
  announcement.setAttribute('aria-live', 'polite');

  let disposed = false;
  let needsGesture = false;
  let playAttempt;
  let detachSource;
  let triedFallback = false;
  let switchingAt = 0;
  function syncControl() {
    const resume = needsGesture && poster.hidden;
    sound.textContent = resume ? 'Resume' : '';
    if (resume) sound.setAttribute('data-resume', '');
    else sound.removeAttribute('data-resume');
    sound.setAttribute('aria-label', resume ? 'Resume film' : needsGesture ? 'Start film' : 'Film sound');
    if (needsGesture) sound.removeAttribute('aria-pressed');
    else sound.setAttribute('aria-pressed', String(!video.muted));
  }
  async function start() {
    if (playAttempt) return;
    const attempt = playAttempt = {};
    try {
      await video.play();
    } catch (error) {
      if (attempt === playAttempt && !disposed && !sound.disabled && error.name === 'NotAllowedError') {
        needsGesture = true;
        syncControl();
      }
    } finally {
      if (attempt === playAttempt) playAttempt = undefined;
    }
  }
  function restart(position) {
    if (disposed || sound.disabled) return;
    // A source change aborts any play() promise belonging to the previous file.
    playAttempt = undefined;
    switchingAt = position;
    start();
  }
  function toggleSound() {
    if (disposed || sound.disabled) return;
    video.muted = !video.muted;
    syncControl();
    announcement.textContent = video.muted ? 'Sound off' : 'Sound on';
  }
  video.addEventListener('playing', () => {
    if (disposed || sound.disabled) return;
    poster.hidden = true;
    switchingAt = 0;
    needsGesture = false;
    syncControl();
  });
  video.addEventListener('pause', () => {
    if (disposed || sound.disabled || !video.paused || video.error) return;
    needsGesture = true;
    syncControl();
  });
  video.addEventListener('error', () => {
    if (disposed || sound.disabled) return;
    const source = video.getAttribute?.('src') ?? video.src;
    if (!triedFallback && source !== film.url) {
      // Lower-bandwidth source unavailable. Try the original once and
      // preserve the playhead if the interruption happened mid-film.
      triedFallback = true;
      const position = video.currentTime || switchingAt;
      detachSource?.();
      detachSource = undefined;
      if (position > 0) video.addEventListener('loadedmetadata', () => {
        if (!disposed && !sound.disabled) video.currentTime = position;
      }, { once: true });
      video.src = film.url;
      restart(position);
      return;
    }
    sound.disabled = true;
    const message = document.createElement('p');
    message.className = 'film-error';
    message.textContent = 'The film could not load. ';
    const link = document.createElement('a');
    link.href = film.url;
    link.textContent = 'Watch film ↗';
    message.append(link);
    frame.replaceChildren(message);
  });
  syncControl();
  frame.replaceChildren(video, poster, sound, announcement);
  const captions = film.captions ? addCaptions(frame, video, film.captions) : null;
  detachSource = attachSource(video, film, restart);
  start();

  return {
    toggleSound,
    toggleCaptions() { captions?.toggle(); },
    togglePlayback() {
      if (disposed || sound.disabled) return;
      if (video.paused) start();
      else video.pause();
    },
    activateFilm() {
      if (disposed || sound.disabled) return;
      // The tap can reach us before the browser delivers its pause event.
      if (needsGesture || video.paused) start();
      else toggleSound();
    },
    destroy() {
      if (disposed) return;
      disposed = true;
      captions?.destroy();
      detachSource?.();
      video.pause();
      video.removeAttribute('src');
      video.load();
      frame.replaceChildren();
    },
  };
}
