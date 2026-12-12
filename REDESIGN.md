# Redesign 2026: site spec

Photography portfolio. Minimal and curated. This file is the source of truth for the redesign.
The Figma file (Website 2.0) is the visual reference.

## Pages

**Home**
- One curated image at a time, 8 in total, no titles.
- Clicking or tapping shows the next image.
- The counter `1/8` at the bottom center is the only UI besides the nav.

**Index**
- A plain list: `Name, type`. Types are editorial, commercial or personal only.
- No numbers, years or lines.
- Desktop: hovering a line shows a small preview image (1 column, the one left of the list, top-aligned with it) and sets the line in italic.
- Mobile: no hover, so tapping a line opens the project.

**Project** (opened from Index, at `/projects/<slug>/`)
- Images scroll vertically, centered, sized by the page width only (like Intini, Sasha Satchi, Yu Mei): 2 grid columns wide, centered (columns 3–4 of 6 on desktop, 2–3 of 4 on tablets, both columns on phones), 126px (7 lines) apart. The screen height changes nothing: portrait photos are taller than landscape ones, and on short screens you scroll through a photo.
- After the last image, the ending, alone on an otherwise white screen when scrolled to the very end: no text, only previews of 4 other projects, picked at random on each visit, exactly as wide as the photos above: that width split into 4 equal sub-columns, 18px apart (2 per grid column, so the middle gap falls on the gutter between the columns), each portrait preview cropped to 4:5 in one slot; a landscape preview spans two slots (a whole grid column) at the same height, so it stays landscape (Vignelli's double grid). So the row shows 4 previews, or 3 with a landscape one. The same on every screen: portrait previews about 99 × 124px on a 1440px laptop, 71 × 89px on a phone.
- The nav stays fixed on top.
- The middle of the nav (centered on the page) shows the project name and type ("Wael, personal"). Not a link. Hidden on phones, like Index and Info. Hovering a preview in the ending puts that project there instead, in ( ) as on Home ("(Ameni, personal)"); the page's own name comes back when the mouse leaves the previews.
- With a mouse, the pointer is the image counter, the same one as on Home (3/13): it shows the image at the middle of the screen and updates while scrolling, up or down. Over links and the nav the normal pointer shows, and so it does on the ending.

**Info**
- No photo.
- About: bio, with `@yousri.cherif` as the last line.
- Contact: email, plus "Commissions and rates on request."
- Selected clients stays hidden until there are more clients.
- `© 2026` at the bottom left.
- There is no Close button anywhere on the site.

## Nav
- Desktop: "Yousri Cherif" on the left, `Index   Info` (no comma, one gutter apart) on the right, Info ending at the right margin. The middle of the bar, centered on the page (not between the name and the links), is for a project name: on Home the project of the current image, linking to it, with ( ) on hover, updating with each image (empty if the image is in no shown project; matched automatically, no CMS field); on project pages that project's name (see Project); empty on Index and Info. Hidden on phones.
- Index and Info get parentheses on hover, and the current page keeps them, also in the mobile menu: (Index). In the desktop nav and on Close, they hang outside the word, so the word itself stays aligned. Never on the name. The parentheses are part of the text line, always there but invisible until shown, so nothing moves.
- Small screens: the name on the left and the word "Menu" on the right. It opens a full-screen menu with Index and Info centered and turns into "Close".
- Over photos the nav stays readable: it's white with a "difference" blend, so it shows black on white and inverts over images (as on anadominguez.es).
- The name is in medium weight (500). The current page in the nav is medium italic (tokens `--nav-current-weight` and `--nav-current-style`). The hovered project in Index is italic.

## Type and grid
- Ubuntu Sans 12/16 everywhere (Regular, Medium, Italic, Medium Italic). Pure black `#000` on pure white `#fff`, never grey.
- Selected text: white on black, as on anadominguez.es. Photos can't be selected, so a drag across the page never darkens them.
- Grid after the Vignelli Canon: one unit, the 18px line height. Side margins and gutters are one unit (tight margins give tension); every vertical space is a whole number of units (paragraphs 1, sections 3, photo gaps 7, page top 8), so text and photos sit on the same lines.
- Columns chosen for the content, not as fine as possible: 6 on desktop, 4 on tablets (up to 1023px), 2 on phones. Index list and Info text start in the right half (column 4 of 6, 3 of 4). The name spans the first 2 columns, Index and Info the last 2.
- TRIAL ONLY: press G to show the grid columns.

## Design system
- Every value (font, text sizes, colors, margins, spacing, columns) lives in `src/css/tokens.css`. Change it there and it updates on every page.
- `src/css/site.css` only references tokens and holds no raw values.
- Text roles: body, heading, nav, button and caption. Today they're all 12/16; to change a role, point it to another size.
- Mobile breakpoint: 767px. It's written in both `tokens.css` and `site.css`, because CSS can't use a variable inside a media query. One more breakpoint, only in `tokens.css`: tablets (up to 1023px: 4 columns).
- No animations for now. Things appear and disappear instantly.

## Code
- The site is built with Eleventy: templates in `src/` become plain HTML in `_site/` (not committed).
- Content lives in `content/`, edited in Pages CMS (setup in `.pages.yml`); design and layout stay in code:
  - `content/projects.json`: every project (name, type, status shown/hidden, images, preview image), in Index order. The preview image shows on Index and at the end of project pages; if empty, the first image is used. A shown project gets its page, its Index line and a place among the "more projects". Its web address comes from its name.
  - `content/home.json`: the Home images, in order.
  - `content/info.json`: the Info text (about, Instagram, email, contact note).
  - `src/_data/` reads these files and shapes them for the pages (only shown projects, web addresses). `lib/` holds the helpers.
  - When a page gets a new piece of content, add its field to `.pages.yml` and the template in the same commit.
- Shared layout (head, nav, mobile menu): `src/_includes/base.njk`.
- Pages: `src/index.njk` (Home), `src/index/index.njk` (Index), `src/info/index.njk` (Info), `src/projects/project.njk` (one page per project), `src/404.njk`.
- Images: originals in `src/images/`. The build converts every page image to WebP (max 2000px wide) and adds its width and height, so pages don't jump while loading. Visitors only download these copies.
  - Prepare photos before uploading: in Finder, select them, right-click → Quick Actions → "Prepare for website", type the project name. It saves copies (long edge 2000px, JPG quality 85, metadata and GPS removed) as `project-01.jpg`, `project-02.jpg`… all in one folder, `Pictures/Website`. Preparing more photos for a project later continues its numbering, so nothing is overwritten. Originals stay untouched.
    - Code: `tools/prepare-images.js` (macOS only, nothing to install). The Quick Action, `tools/Prepare for website.workflow`, just runs it.
    - Install or update it on a Mac: copy the `.workflow` to `~/Library/Services/`. It expects the repo at `~/Developer/Website`.
  - Names: lowercase with dashes, `project-number.jpg` (e.g. `alaia-01.jpg`). Order is set in the CMS, not by the number.
  - The build stops if an original is over 10 MB (`lib/check-images.js`), so camera files never land in Git's history.
- One script for all pages: `src/js/site.js` (mobile menu, Home click, Index hover preview, project counter, project-end previews).
- Home: clicking the left half of the screen goes to the previous image, the right half to the next. Arrow keys work too: right and up go forward (the counter goes up), left and down go back. With a mouse, the cursor is replaced by the counter (1/4) that follows it and inverts over photos; over the nav and links it returns to normal (shared with project pages). On touch screens the counter stays at the bottom center.
- Preview on your Mac: run `npm start` in the project folder, then open http://localhost:4321. It rebuilds and reloads on every change.

## Code rules
- Clean over quick: no patches on patches. When something changes, restructure so the code reads as if it was written that way from the start.
- No raw values in `site.css`: add or reuse a token.
- CSS order: reset, base, nav, bottom bar, Home, Index and Info, project, small screens.
- JS: one function per feature (`initMenu`, `initHome`, `initIndexPreview`, `initProjectSuggestions`, `initProjectCounter`). Use CSS instead of JS wherever CSS can do it (hover states, for example).
- Small commits with clear messages.

## Workflow
- `main` is the live site (GitHub Pages, yousricherif.com).
- `v1` tags the old site.
- All redesign work happens on `redesign`, with small commits.
- To launch:
  1. In GitHub: Settings → Pages → Source: "GitHub Actions" (the site is now built, not served as raw files).
  2. Merge the pull request into `main`. `.github/workflows/deploy.yml` builds and publishes it.
  3. In Pages CMS, switch the branch to `main`: from then on every save goes live within about a minute.
