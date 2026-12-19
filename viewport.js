const ua = navigator.userAgent;
if (/\bInstagram[ \/]\d+/i.test(ua) && /\b(?:iPhone|iPad|iPod|Android)\b/i.test(ua)) {
  document.documentElement.setAttribute('data-instagram', '');
}

// Center the real document space behind Safari's bars on each viewport change.
function centerSheet() {
  if (window.visualViewport?.scale > 1) return;
  const app = document.getElementById('app');
  if (getComputedStyle(app).scrollSnapAlign !== 'start') return;
  if (Math.abs(window.scrollY - app.offsetTop) > 1) {
    window.scrollTo({ top: app.offsetTop, behavior: 'instant' });
  }
}
centerSheet();
window.addEventListener('pageshow', centerSheet);
window.addEventListener('resize', centerSheet);
window.visualViewport?.addEventListener('resize', centerSheet);

// Safari can still pan a locked root when its toolbar is collapsed. Stop a
// one-finger drag before the sky moves, while preserving zoom and long menus.
const phone = matchMedia('(max-width: 760px), (pointer: coarse) and (max-height: 550px)');
function keepSkyStill(event) {
  if (!event.cancelable || event.touches.length !== 1 || window.visualViewport?.scale > 1) return;
  if (!document.querySelector('.sky, picture.note-scenery')) return;
  const panel = event.target.closest?.('.experience, .catalog-detail, .catalog-unavailable');
  if (panel && panel.scrollHeight > panel.clientHeight + 1) return;
  event.preventDefault();
}
function updateSkyLock() {
  if (phone.matches) document.addEventListener('touchmove', keepSkyStill, { passive: false });
  else document.removeEventListener('touchmove', keepSkyStill);
}
updateSkyLock();
phone.addEventListener('change', updateSkyLock);
