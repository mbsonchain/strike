import { description, notFound } from './content.js';
import { escapeHtml } from './pages.js';

export const site = 'https://www.strikeout.us';
const image = site + '/assets/strikeout-s.png';

// Build and client-side navigation must produce the same tab, search and sharing fields.
export function metadata(page) {
  const title = page.slug === 'home' ? 'STRIKEOUT' : page.title + ' - STRIKEOUT';
  const tags = [
    '<title>' + escapeHtml(title) + '</title>',
    '<meta name="robots" content="' + (page === notFound ? 'noindex' : 'index, follow') + '">',
  ];
  if (page !== notFound) {
    const url = site + '/' + page.slug;
    tags.push('<link rel="canonical" href="' + url + '">');
    const fields = {
      description,
      'og:site_name': 'STRIKEOUT',
      'og:type': 'website',
      'og:url': url,
      'og:title': title,
      'og:description': description,
      'og:image': image,
      'og:image:alt': 'STRIKEOUT S',
      'twitter:card': 'summary',
      'twitter:title': title,
      'twitter:description': description,
      'twitter:image': image,
      'twitter:image:alt': 'STRIKEOUT S',
    };
    for (const [key, value] of Object.entries(fields)) {
      const attr = key.startsWith('og:') ? 'property' : 'name';
      tags.push(`<meta ${attr}="${key}" content="${escapeHtml(value)}">`);
    }
  }
  return tags.join('\n  ');
}
