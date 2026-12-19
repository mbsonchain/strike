# Strikeout

A static site using the original Strikeout sky photograph, S artwork and Articulat CF font. No framework or build dependencies.

## Experience

- The homepage at `/` opens with the stationary S. Old `/home` bookmarks open the same page and the browser restores the root URL. Clicking the S opens the film, which automatically starts muted. Direct `/ghosts` visits also autoplay. The menu is at `/catalog`. Old `/#video` and `/#catalog` links still work. The small S returns to the entrance.
- The film plays inline and loops. If autoplay is blocked or playback has stopped, tap the picture to start or resume. During playback, tapping the film toggles sound.
- The desktop catalog waits for a first film view before mounting the player. After that, the wordless switch and browser history preserve the same player, its position and its sound setting. Opening a separate page or returning to the entrance releases the player.
- Mobile shows the logo, horizontal film and five catalog links together. Short screens prioritize the 16:9 picture and keep the catalog reachable. Tall phones load the central portion of the original sky at the original pixel density. Only the background extends behind the browser controls. An oversized document with one snap point holds the sky while the logo, film and catalog stay in the viewport. Returning home focuses the heading, and Tab moves to the solid black S.
- The menu links to Studios, Service (Student Service Corp), Dopo, Formal and About. Catalog labels use `articulat-cf` at weight 900. The service page has moved from `/ssc` to `/service`. The original archive is available at `/network`.
- Each section fits one handwritten drawing above the back arrow. The build uses the original pen strokes in `assets/notes`. On mobile, Service, Dopo and Formal add space before the tappable address. The handwritten STRIKEOUT title on About links home. Both layouts straighten SUMMER and enlarge “venture development ecosystem”. The mobile introduction uses a heavier stroke. The primary FORMAL paper flowers frame both layouts. Each catalog link opens the section’s static HTML with its responsive SVG artwork embedded as data URLs. Opening a section never needs a second request for the handwriting. The entrance, film and catalog do not download those drawings. On mobile only the scenery extends beyond the viewport. The artwork and controls fit in one dynamic viewport from first paint, independent of script timing and browser scroll restoration.
- Desktop `/network` keeps the sky around a live Desert / FORMAL embed, with six smaller, empty archive folders, three on each side of the centered inset. The source is `https://desertformal.com/embed/network`, which reuses Desert/Formal's published offering content without its surrounding navigation or clocks. New Desert/Formal publications appear on the next load or refresh, without a Strikeout content update. The inset's Desert/FORMAL switch stays usable and offering links open full detail pages in new tabs. Archive folders expand to an empty-state message.
- Mobile `/network` displays “404” and “catalog available on desktop only” centered over the sky, with the S, back navigation and a direct link to the public FORMAL archive. It does not create or load an iframe. Crossing the 760px breakpoint updates the page.
- Desktop catalog rows extend to both viewport edges without borders or divider lines. Mobile catalog taps first preview the section's highlight; a second tap on that same section opens it. Selecting another row switches the preview. Returning from a subpage or crossing the desktop/mobile breakpoint clears the selection. Desktop clicks and keyboard activation open links directly.
- The original poster covers the player until the film starts. The transparent film button is keyboard accessible and uses the same surface for a blocked start and for sound. Before scripts load, the poster is a still image. After a media error, tapping the poster retries playback inside the same frame. The page never links directly to the movie file.

## Content and media

`content.js` contains the hosted native video URL, accessible title, poster and catalog entries. Full movies stay outside Git. The web copy preserves the supplied master's 1920 × 1080 resolution and 24000/1001 frame rate, using H.264 CRF 16 with AAC 320 kb/s audio and fast-start metadata. The original master and its opening frames are unchanged.

The optional lower-bandwidth file must have identical timing. Upload it under a versioned name in the films directory of the existing R2 bucket. Verify the public MIME type, length, byte ranges and playback before setting film.compactUrl in content.js. With that property set, data saver or constrained connections can start with the smaller file. A sustained playback stall can switch to it at the current position. Without it, the full-resolution file is the only source.

The film is served directly from Cloudflare R2 through `media.strikeout.us`, outside Vercel Blob and Vercel's video transfer usage. The website remains on Vercel. R2 outgoing transfer is free; storage and request allowances still apply. Use versioned object names, `video/mp4`, long-lived immutable caching and byte-range delivery. Upload credentials are temporary and never included in the site or repository.

Cloudflare has two ordered cache rules scoped to `https://media.strikeout.us/*.mp4*`: first preserve strong ETags, then bypass edge cache so R2 receives the browser's range requests directly. This follows [Cloudflare's Safari MP4 guidance](https://developers.cloudflare.com/cache/troubleshooting/mp4-videos-on-ios-and-safari/). Browser caching still respects the object's immutable cache header. Verify actual GET ranges, including `bytes=0-1`; an `Accept-Ranges` header alone does not establish that streaming works.

## Development and verification

Run `npm run build`, then `npm run dev`. Run `npm run check` and `npm test` for syntax, playback invariants and complete-release checks.

Local previews always replace the hosted film URL with `/__local-film.mp4`. The development server streams `../media/strikeout/ghost-town-1080p.mp4`, or the path specified by `LOCAL_FILM_PATH`, with byte-range support. If that file is missing, playback stays unavailable locally; it never falls back to the hosted film. Keep full movies outside Git and outside temporary directories. Use local playback for design and interaction testing. Production hosting checks should use HEAD or small byte ranges, followed by one brief playback verification after a source change.

Tests verify that sound toggles and playback controls operate separately. Browser checks cover autoplay, consecutive sound taps, uninterrupted time across the desktop switch, navigation and the absence of film shortcuts. Mobile-sized Chromium checks do not establish physical iPhone Safari behavior.

`/mobile-preview` embeds the actual site at 390 × 844 on desktop and redirects phones to `/ghosts`. It is a layout preview, not iPhone Safari emulation. No diagnostic link, reporting endpoint or playback visibility gate is shipped.

## Releases

Vercel builds the static `dist` directory. The build fingerprints HTML, styles and the complete module graph into `/releases/<hash>/`, so every page loads one consistent release. Relative imports stay within that release. `/release.json` and the `strikeout-release` HTML meta identify the deployment. The versioned scripts and styles are immutable. The release manifest is never cached. Older open tabs can request assets from a previous deployment, so Vercel rewrites missing drawing, script and style paths to their stable copies.

Only public-facing brand assets and the movie poster are in this repository. Store exports, theme backups and the original movie are not published here.

The Dopo reference is the September 22 theme backup's `page.dopo.json`, `dopo-desktop.liquid` and `dopo-mobile.liquid`; its unchanged logo is `new_flat_white.png` from the original Shopify files. The FORMAL page and its menu highlight use a local copy of the Network print from `https://desertformal.com/formal-street-vegetato-repeat.svg`. Both repeat at the original size. The catalog inset is served by Desert/Formal itself. Its `/embed/network` route permits framing by the two Strikeout production origins; other Desert/Formal routes retain their existing framing restriction. There is no copied catalog content or local frame bundle to maintain.
