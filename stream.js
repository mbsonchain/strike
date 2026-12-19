// The two MP4s share the same edit, audio timing and frame rate. Keep 1080p on
// unmetered connections unless the viewer actually runs out of buffered frames.
export function preferCompact(connection) {
  return !!connection && (connection.saveData ||
    ['slow-2g', '2g', '3g'].includes(connection.effectiveType) ||
    (connection.downlink > 0 && connection.downlink < 8));
}

export function attachSource(video, film, restart) {
  const compact = film.compactUrl;
  if (!compact || preferCompact(globalThis.navigator?.connection)) {
    video.src = compact || film.url;
    return;
  }
  video.src = film.url;

  // Ignore normal startup, seeks, brief waits and intentionally paused playback.
  let timer;
  function cancel() {
    clearTimeout(timer);
    timer = undefined;
  }
  function listen(stop) {
    const method = stop ? 'removeEventListener' : 'addEventListener';
    video[method]('waiting', wait);
    for (const event of ['playing', 'seeking', 'pause', 'ended', 'error']) video[method](event, cancel);
  }
  function wait() {
    if (timer || video.seeking || video.paused || video.currentTime < 0.1) return;
    timer = setTimeout(() => {
      timer = undefined;
      if (video.paused || video.error || video.seeking || video.readyState >= 3 || video.ended) return;
      const position = video.currentTime;
      listen(true);
      video.src = compact;
      video.currentTime = position;
      restart(position);
    }, 3500);
  }
  listen(false);
  return () => {
    cancel();
    listen(true);
  };
}
