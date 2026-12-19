import { menuPages, film } from './content.js';

export const escapeHtml = (value) => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

const back = '<nav class="controls" aria-label="Page navigation"><a class="back" href="/catalog" aria-label="Back to catalog">←</a></nav>';
const frameUrl = 'https://desertformal.com/embed/network';
const archiveFolders = numbers => `<div class="archive-folders" aria-label="Catalog archives ${numbers[0]}–${numbers.at(-1)}">${numbers.map(n => `<details class="archive-folder"><summary><span class="folder-shape" aria-hidden="true"></span><span>Archive ${String(n).padStart(2, '0')}</span></summary><p>Nothing archived yet.</p></details>`).join('')}</div>`;

export function noteMarkup(page, drawingUrl) {
  const { text, site } = page.note;
  const art = page.art || page.slug;
  const about = page.slug === 'about';
  const mobile = site || about
    ? `<source media="(max-width: 760px), (pointer: coarse) and (max-height: 550px)" srcset="${drawingUrl(art + '-mobile.svg')}">` : '';
  const desktop = drawingUrl(about ? 'about-desktop.svg' : art + '.svg');
  const wordmark = about ? '<a class="about-wordmark" href="/" aria-label="STRIKEOUT home"></a>' : '';
  const scenery = page.scenery?.pattern
    ? `<div class="note-scenery" aria-hidden="true" style="background-image: url('${escapeHtml(page.scenery.pattern)}')"></div>`
    : page.scenery && `<picture class="note-scenery" aria-hidden="true">
        <source media="(max-aspect-ratio: 2/3)" srcset="/assets/strikeout-sky-portrait.jpg">
        <img src="${escapeHtml(page.scenery.image)}" alt="" fetchpriority="high">
      </picture>`;
  const flowers = about
    ? '<div class="note-flowers" aria-hidden="true"><span></span><span></span><span></span></div>' : '';
  const link = site ? `<a class="note-site" href="https://${escapeHtml(site)}/" target="_blank" rel="noopener"><span class="sr-only">${escapeHtml(site)} (opens in a new tab)</span></a>` : '';
  return `${scenery || ''}<section class="note-page" aria-labelledby="page-title">
    <h1 id="page-title" class="sr-only" tabindex="-1">${escapeHtml(page.title)}</h1>
    ${flowers}
    <div class="note-composition">
      <div class="note-drawing">
        <picture>${mobile}<img src="${desktop}" alt="${escapeHtml(text)}"></picture>
        ${wordmark}
        ${link}
      </div>
    </div>
    ${back}
  </section>`;
}

export function pageMarkup(page, logo, isMobile = false) {
  if (page.slug === 'network') {
    if (isMobile) {
      return `<section class="detail catalog-unavailable" aria-labelledby="page-title">${logo}
        <div class="catalog-unavailable-copy"><h1 id="page-title" tabindex="-1">404</h1><p>catalog available on desktop only</p><p><a href="https://desertformal.com/network/archive/all">open the FORMAL archive ↗</a></p></div>${back}</section>`;
    }
    return `<section class="detail catalog-detail" aria-labelledby="page-title">${logo}
      <h1 id="page-title" class="sr-only" tabindex="-1">Catalog</h1>
      <div class="catalog-content">
        ${archiveFolders([1, 2, 3])}
        <iframe class="catalog-window" title="Desert / FORMAL catalog" src="${frameUrl}" referrerpolicy="strict-origin-when-cross-origin"></iframe>
        ${archiveFolders([4, 5, 6])}
      </div>${back}</section>`;
  }
  return null;
}

const markAttribute = page => page?.mark ? ` data-mark="${escapeHtml(page.mark)}"` : '';
export const logoMarkup = '<div class="masthead"><a class="site-logo" href="/" aria-label="Strikeout entrance"><img src="/assets/strikeout-s.png" alt="Strikeout" width="484" height="435"></a></div>';

export const entranceMarkup = '<section class="entrance" aria-label="STRIKEOUT"><h1 class="sr-only" tabindex="-1">STRIKEOUT</h1><a class="enter" href="/ghosts" aria-label="Enter STRIKEOUT"><img src="/assets/strikeout-s.png" alt="Strikeout S" width="484" height="435"></a></section>';

export function experienceMarkup(view) {
  return `<div class="experience" data-view="${view}">
    <h1 class="sr-only">${view === 'catalog' ? 'Catalog' : escapeHtml(film.title)}</h1>
    ${logoMarkup}
    <div class="stage">
      <section class="film-panel" aria-label="Strikeout film" tabindex="-1"><div class="film-frame"><a class="film-fallback" href="${escapeHtml(film.url)}" aria-label="Watch GHOST TOWN"><img src="${escapeHtml(film.poster)}" alt="" loading="lazy"></a></div></section>
      <nav class="catalog-panel" aria-label="Strikeout catalog"><div class="catalog-list">${menuPages.map(item => `<a class="catalog-row" data-section="${item.slug}"${markAttribute(item)} href="/${item.slug}">${escapeHtml(item.title)}</a>`).join('')}</div></nav>
    </div>
    <nav class="controls" aria-label="View navigation">
      <a class="fallback-switch" href="${view === 'catalog' ? '/ghosts' : '/catalog'}">${view === 'catalog' ? 'GHOST TOWN' : 'Catalog'}</a>
      <button class="view-switch" role="switch" aria-label="Catalog view" aria-checked="${view === 'catalog'}"><span></span></button>
    </nav>
  </div>`;
}
