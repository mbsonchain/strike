const ua = navigator.userAgent;
if (/\bInstagram[ \/]\d+/i.test(ua) && /\b(?:iPhone|iPad|iPod|Android)\b/i.test(ua)) {
  document.documentElement.setAttribute('data-instagram', '');
}

// The one snap target is the center of the oversized scenery. Only the
// background scrolls, so focus restoration never displaces the controls.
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
