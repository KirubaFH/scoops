# Scoop DeVille website

Marketing website for **Scoop DeVille**, an ice cream shop scooping in Philadelphia since 1989, with shops in Philadelphia and South Jersey.
Live site: https://www.scoopdevilleicecream.com/

It is a static site: plain HTML, CSS and jQuery, with no build step, no framework and no package manager. What is in the repo is what gets served.

---

## Running it locally

The header, footer and mobile menu are loaded with JavaScript (see [Shared header, footer and menu](#shared-header-footer-and-menu)), so opening a file straight from disk (`file://`) will not show them. Serve the folder instead:

```bash
cd scoops
python3 -m http.server 8000
```

Then open http://localhost:8000/.

Clean URLs like `/catering` come from `.htaccess`, which only works on the Apache server. Locally, use `/catering/`, `/catering/corporate/` and `/catering/weddings/` (with the trailing slash).

---

## Folder structure

```
scoops/
├── index.html              Home page
├── about.html              About us
├── menu.html               Menu
├── flavor.html             Flavors
├── vegan.html              Vegan ice cream
├── location.html           Shop locations (filled from locations.json)
├── cakeorder.html          Ice cream cakes / order cakes
├── cateringorder.html      Catering order (order online, by shop)
├── catering/
│   ├── index.html          Main catering page        -> /catering
│   ├── corporate/index.html Corporate catering        -> /catering/corporate
│   └── weddings/index.html  Wedding catering          -> /catering/weddings
├── privateevents.html      Private events
├── fundraising.html        Fundraising
├── wholesale.html          Wholesale
├── partners.html           Partners
├── franchise.html          Franchise (uses Swiper slider)
├── privacy.html            Privacy policy
├── includes/
│   ├── header.html         Desktop header and navigation
│   ├── mobilemenu.html     Mobile menu
│   └── footer.html         Footer and mobile bottom CTA bar
├── assets/
│   ├── css/                style.css (main), resp.css (responsive),
│   │                       mobilemenu.css, swiper.css
│   ├── js/                 script.js (site behaviour), locations.js,
│   │                       jQuery, jquery.sticky, Lenis
│   ├── data/locations.json Shop details: one source of truth
│   ├── images/             All images, WebP (see Images below)
│   └── videos/             Home page video and poster
├── .htaccess               Apache rules: clean catering URLs, redirects
├── robots.txt
└── sitemap.xml
```

---

## How the site works

### Shared header, footer and menu

Every page has empty placeholders:

```html
<div id="mobile-menu"></div>
<div id="header"></div>
...
<div id="footer"></div>
```

`assets/js/script.js` loads `includes/header.html`, `includes/mobilemenu.html` and `includes/footer.html` into them. **To change the navigation or footer, edit the files in `includes/`. Don't edit individual pages.**

### Paths work from any folder or subpath

`script.js` and `locations.js` work out the site root (`SITE_ROOT`) from where `script.js` was loaded. Links inside the included header, footer and menu are written relative to the site root (for example `about.html`, `catering/`) and are rewritten at load time. This means the site works:

- at the domain root (`/`)
- under a subpath (for example a GitHub Pages or staging folder)
- from nested pages like `/catering/` and `/catering/corporate/`

Inside a page's own HTML, use paths relative to that file: `assets/...` at the top level, `../assets/...` in `catering/`, and `../../assets/...` in `catering/corporate/` and `catering/weddings/`.

### Shop locations (`assets/data/locations.json`)

All shop details (name, address, phone, hours, order links) live in `assets/data/locations.json`. The shops are `midtown`, `south-street`, `haddon-township` and `wildwood`. `locations.js` fills them into pages, so **a phone number or address only needs changing in one place.**

- Blocks: `<div data-loc-render="TYPE"></div>`, where TYPE is `location-page`, `home-shops`, `phone-list`, `order-menu`, `cake-order` or `catering-order`.
- Inline values: `<span data-loc="midtown" data-loc-field="street"></span>`, where the field is `name`, `shortName`, `street`, `cityLine`, `address` or `phone`.

See the comment at the top of `assets/js/locations.js` for details.

### Mobile bottom CTA bar

The footer has a pinned call-to-action button on mobile. Each page sets its own text and link on the `<body>` tag:

```html
<body data-bottom-cta-text="Get a Catering Quote"
      data-bottom-cta-href="#quote"
      data-bottom-cta-subtext="Text or call ...">
```

### Other behaviour in `script.js`

Lenis smooth scrolling (turned off when the user prefers reduced motion), home video play/pause, show more/less, copy-email toast, Bootstrap tab navigation, the desktop mega menu, the mobile accordion menu, and the FAQ accordion.

### Third-party libraries (loaded from CDNs)

Bootstrap 5.3.8 (CSS and JS bundle), Font Awesome 7, Google Fonts (Raleway, Zilla Slab), and Swiper 12 on the franchise page. jQuery 3.6.0, jquery.sticky and Lenis are kept locally in `assets/js/`.

---

## Catering pages

| URL | File | Audience |
|---|---|---|
| `/catering` | `catering/index.html` | Everyone: pricing, what we cater, area, booking steps, FAQ |
| `/catering/corporate` | `catering/corporate/index.html` | Offices and company events |
| `/catering/weddings` | `catering/weddings/index.html` | Weddings |

The corporate and weddings pages use the same layout and CSS classes as the main catering page: banner, intro with buttons, "Event photos", "What we bring" cards, "Get a catering quote", and "More from Scoop DeVille".

`.htaccess` serves each folder's `index.html` at the clean URL without a trailing slash (`DirectorySlash Off`). **If you add another catering sub-page, add it to the `RewriteRule` for corporate and weddings in `.htaccess`.** If you don't, the URL without a slash will not load.

---

## Images

- **Use WebP for all images.** Convert JPG and PNG files before adding them, and resize large photos first. About 1600px on the long side is plenty for this site.
- Group images by section in `assets/images/` (`catering/`, `cakes/`, `menu/`, `vegan/`, `franchise/`, `partner/`).
- Always set `width`, `height` and a descriptive `alt`. Use `loading="lazy"` for images below the fold.
- Square photo tiles (`.cater-card-img`) crop images to fill the square with `object-fit: cover`.

A quick way to convert and resize with Python and Pillow:

```bash
python3 -c "
import sys, os
from PIL import Image
for f in sys.argv[1:]:
    im = Image.open(f)
    im = im.convert('RGBA' if im.mode in ('RGBA','LA','P') else 'RGB')
    im.thumbnail((1600, 1600))
    im.save(os.path.splitext(f)[0] + '.webp', 'WEBP', quality=82, method=6)
" photo1.jpg photo2.png
```

---

## Tracking and analytics

Every page includes, in the `<head>`:

- **Google Tag Manager**, container `GTM-N25T8HDN` (plus the `<noscript>` iframe at the top of `<body>`)
- **Meta Pixel**, ID `1621028418203017`
- the **inKind** script

**GTM triggers rely on stable button `id`s. Don't rename or remove them without updating GTM.**

| id | Where | Purpose |
|---|---|---|
| `quote-email-link` | Catering pages, quote block | Catering lead: email |
| `quote-call-btn` | Catering pages, quote block | Catering lead: call |
| `quote-text-btn` | Catering pages, quote block | Catering lead: text |
| `quote-order-online` | Catering pages, quote block | Catering: order online |
| `fran-cta-request-info` | franchise.html | Franchise Lead event |
| `become-franchisee-request-info` | franchise.html | Franchise Lead event |
| `bottom-bar-cta` | footer (mobile bottom bar) | Bottom CTA clicks |

An `id` must be unique within a page. It is fine to reuse the same `id` on different pages, which is how all catering pages share the `quote-*` ids.

---

## SEO

- Each page has its own `<title>`, `<meta name="description">` and `<link rel="canonical">`. Canonical URLs use `https://scoopdevilleicecream.com/...`.
- Structured data (JSON-LD) is in the `<head>` of the home, franchise, privacy, catering order and catering pages. The main catering page has `FAQPage`, `LocalBusiness` and `Service`, and the corporate and weddings pages have `Service` and `BreadcrumbList`. **If you edit an FAQ on the page, update the matching FAQ schema too.** Check changes with Google's Rich Results Test.
- `sitemap.xml` lists the public pages. Add new pages when they go live and update `<lastmod>` when a page changes.
- `robots.txt` allows everything and points to the sitemap.
- `.htaccess` sends the old `/catering.html` URL to `/catering` with a 301 redirect.

---

## Adding a new page: checklist

1. Copy the closest existing page so the GTM, Meta Pixel, CSS and JS includes come with it.
2. Fix relative paths for the page's folder depth (`assets/`, `../assets/` or `../../assets/`).
3. Set the `<title>`, meta description, canonical URL and JSON-LD.
4. Set the `data-bottom-cta-*` attributes on `<body>`.
5. Keep the `#mobile-menu`, `#header` and `#footer` placeholders and the `locations.js` and `script.js` scripts at the end of the body.
6. Use WebP images with `width`, `height` and `alt`.
7. Add the page to the navigation in `includes/` if needed, and to `sitemap.xml` when it goes live.
8. If it is in a sub-folder that should have a clean URL, add an `.htaccess` rule.
9. Test locally with `python3 -m http.server`, on desktop and mobile widths.

---

## Deployment

The site is hosted on an Apache server (`.htaccess` is required for the catering URLs). There is no build step: deploy the repository files as they are. Git remote: `KirubaFH/scoops` on GitHub.
