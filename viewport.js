const ua = navigator.userAgent;
if (/\bInstagram[ \/]\d+/i.test(ua) && /\b(?:iPhone|iPad|iPod|Android)\b/i.test(ua)) {
  document.documentElement.setAttribute('data-instagram', '');
}
