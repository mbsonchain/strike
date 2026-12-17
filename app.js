import { film, pages, notFound } from './content.js';
import { mountFilm, handleSoundShortcut } from './media.js';
import { pageMarkup, entranceMarkup, experienceMarkup, logoMarkup } from './pages.js';
import { metadata } from './metadata.js';
import { scrollToContent } from './viewport.js';

const app = document.querySelector('#app');
const browserTheme = document.querySelector('meta[name="theme-color"]');
const homeColor = browserTheme.content;
const mobile = window.matchMedia('(max-width: 760px)');
let filmPlayer;

function navigate(path) {
  const destination = new URL(path, location.origin);
  if (location.href !== destination.href) history.pushState({}, '', destination.href);
  render(true);
  scrollToContent();
}

function currentPage() {
  let slug = location.pathname.replace(/^\/+|\/+$/g, '') || 'home';
  // Only the browser sees the old /#video and /#catalog links.
  if (slug === 'home' && ['#video', '#catalog'].includes(location.hash)) {
    slug = location.hash === '#video' ? 'ghosts' : 'catalog';
    history.replaceState(history.state, '', '/' + slug + location.search);
  } else if (slug === 'home' && location.pathname !== '/') {
    // A server redirect could loop for browsers that cached the old / to /home redirect.
    history.replaceState(history.state, '', '/' + location.search + location.hash);
  }
  return pages.find(item => item.slug === slug) || notFound;
}

function render(focus = false) {
  const page = currentPage();
  if (page.slug !== document.body.dataset.page) {
    document.head.querySelectorAll('title, link[rel="canonical"], meta[name="description"], meta[name="robots"], meta[property^="og:"], meta[name^="twitter:"]').forEach(node => node.remove());
    document.head.insertAdjacentHTML('beforeend', metadata(page));
    document.body.dataset.page = page.slug;
  }
  // Switching between the film and its menu must not unmount the video.
  if (page.view && filmPlayer) {
    const catalog = page.view === 'catalog';
    app.querySelector('.experience').dataset.view = page.view;
    app.querySelector('.view-switch').setAttribute('aria-checked', String(catalog));
    app.querySelector('h1').textContent = catalog ? 'Catalog' : film.title;
    return;
  }
  filmPlayer?.destroy();
  filmPlayer = null;
  document.documentElement.style.setProperty('--note-color', page.backgroundColor || '');
  browserTheme.content = page.backgroundColor || homeColor;
  browserTheme.media = page.scenery ? 'not all' : 'all';
  document.body.toggleAttribute('data-note', Boolean(page.note));

  if (page.slug === 'home') {
    if (!app.querySelector('.entrance')) app.innerHTML = entranceMarkup;
    if (focus) app.querySelector('.enter').focus({ preventScroll: true });
    return;
  }
  if (page.view) {
    if (app.querySelector('.experience')?.dataset.view !== page.view) app.innerHTML = experienceMarkup(page.view);
    filmPlayer = mountFilm(app.querySelector('.film-frame'), film);
    if (focus) app.querySelector(page.view === 'catalog' && !mobile.matches ? '.catalog-row' : '.film-panel').focus({ preventScroll: true });
    return;
  }
  app.innerHTML = pageMarkup(page, logoMarkup, mobile.matches) || `<section class="detail" aria-labelledby="page-title">
    ${logoMarkup}
    <div class="detail-content"><h1 id="page-title" tabindex="-1">Not found</h1>
    <div class="detail-copy"><p>This page could not be found.</p></div></div>
    <nav class="controls" aria-label="Page navigation"><a class="back" href="/catalog" aria-label="Back to catalog">←</a></nav>
  </section>`;
  if (focus) app.querySelector('h1').focus({ preventScroll: true });
}

app.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const control = event.target.closest('a, button, input, textarea, select, summary, [contenteditable], [role="button"], [role="switch"]');
  if (control?.matches('a')) {
    if (control.origin !== location.origin || control.target || control.hasAttribute('download')) return;
    // Pointer taps preview a mobile section before opening it; keyboard links stay direct.
    if (control.matches('.catalog-row')) {
      if (mobile.matches && event.detail > 0 && !control.hasAttribute('data-preview')) {
        event.preventDefault();
        app.querySelector('.catalog-row[data-preview]')?.removeAttribute('data-preview');
        control.setAttribute('data-preview', '');
        scrollToContent();
      } else {
        // Follow the real link to the page with embedded handwriting, even from an older catalog.
        control.removeAttribute('data-preview');
      }
      return;
    }
    event.preventDefault();
    navigate(control.href);
  } else if (control?.matches('.view-switch')) {
    navigate(app.querySelector('.experience').dataset.view === 'video' ? '/catalog' : '/ghosts');
  } else if (control?.matches('.film-sound')) {
    filmPlayer?.activateFilm();
  } else if (!control) {
    filmPlayer?.toggleSound();
  }
});
window.addEventListener('popstate', () => { render(true); scrollToContent(); });
window.addEventListener('hashchange', () => { render(); scrollToContent(); });
mobile.addEventListener('change', () => {
  if (location.pathname.replace(/\/$/, '') === '/network') render();
  app.querySelector('.catalog-row[data-preview]')?.removeAttribute('data-preview');
  scrollToContent();
});
window.addEventListener('keydown', event => {
  handleSoundShortcut(event, filmPlayer, !mobile.matches);
});
render();
scrollToContent();
