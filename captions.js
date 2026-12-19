// The desktop C shortcut controls the native track without an overlay.
export function addCaptions(video, src) {
  const track = document.createElement('track');
  track.kind = 'captions';
  track.srclang = 'en';
  track.label = 'English';
  track.src = src;

  video.append(track);
  // Load the small local track with the film. Starting a track download on
  // the first tap can block playback controls in WebKit.
  if (track.track.mode === 'disabled') track.track.mode = 'hidden';

  return {
    toggle() {
      track.track.mode = track.track.mode === 'showing' ? 'disabled' : 'showing';
    },
    destroy() {
      track.remove();
    },
  };
}
