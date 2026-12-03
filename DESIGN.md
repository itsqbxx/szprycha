---
version: alpha
name: PriceRunner-design-analysis
description: "A price-comparison marketplace dressed in Klarna's design system. One near-black ink (#0B051D) does almost all of the work: it fills the 48px-radius hero band, every primary action, the active filter chips, the floating watchlist dock and the footer, while the rest of the page stays white with a cool #F3F3F5 grey for search fields and the offer list. Colour is reserved for commerce signals: a lime pill for how many people are watching a product, lavender for trending, pale red for discounts, purple for promoted offers, mint for the lowest price, and Klarna pink only in the logo badge. Everything interactive is a full pill, product photos sit on 24px tiles with a faint lavender tint, and offer rows are 16px-radius white cards with a hairline border. Display type is the condensed Klarna Title at 64px; everything else is set in the operating system's UI font."

colors:
  primary: "#0B051D"
  primary-hover: "#1F192F"
  primary-active: "#282338"
  on-primary: "#F9F8F5"
  brand-pink: "#FFA8CD"
  accent: "#7039E2"
  accent-strong: "#7B57D8"
  accent-text: "#582FB4"
  accent-subtle: "#E4E0F7"
  accent-wash: "#EFECFF"
  pop: "#CFF066"
  pop-soft: "#E6FFA9"
  canvas: "#FFFFFF"
  surface-subtle: "#F3F3F5"
  surface-subtle-hover: "#E9E9EB"
  surface-subtle-active: "#E0E0E1"
  surface-container: "#F8F7FA"
  surface-hover: "#F5F5F5"
  surface-press: "#EBEBEB"
  image-tint: "rgba(102, 102, 153, 0.05)"
  hairline: "#E2E2E7"
  border-strong: "#C4C3CA"
  ink: "#0B051D"
  body: "#282636"
  secondary-text: "#37363F"
  subtle: "#504F5F"
  placeholder: "#615F6D"
  disabled: "#94939E"
  link-hover: "#6D6977"
  offer-link: "#285BB8"
  footer-link-hover: "#C7C6C4"
  positive: "#06884A"
  positive-strong: "#046234"
  positive-badge: "#C1F4D1"
  positive-subtle: "#E6FCEB"
  negative: "#AE1D1D"
  negative-text: "#931414"
  discount-badge: "#FFB8B8"
  negative-subtle: "#FFE6E6"
  warning: "#FBC64D"
  warning-subtle: "#FFF5E4"
  scrim: "rgba(0, 0, 0, 0.16)"

typography:
  display-hero:
    fontFamily: "'Klarna Title', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif"
    fontSize: 64px
    fontWeight: 700
    lineHeight: 62px
    letterSpacing: 0
  display-hero-mobile:
    fontFamily: "'Klarna Title', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif"
    fontSize: 52px
    fontWeight: 700
    lineHeight: 50px
    letterSpacing: 0
  display-section:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif"
    fontSize: 44px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: 0
  page-title:
    fontFamily: "'Klarna Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: 0
  results-heading:
    fontFamily: "'Klarna Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.3px
  product-title:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: 0
  section-heading:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: 0
  card-heading:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0
  body-md:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0
  ui-label:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0
  price:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0
  price-offer:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0
  body-sm:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0
  label-sm:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0
  caption:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0
  badge:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0
  eyebrow:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 12px
    letterSpacing: 0
    textTransform: uppercase

rounded:
  none: 0px
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  xxl: 32px
  hero: 48px
  full: 9999px

spacing:
  xxs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 20px
  xl: 24px
  xxl: 32px
  gutter: 40px
  section: 48px
  xxxl: 64px
  footer: 80px

components:
  nav-bar:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.ui-label}"
    height: 76px

  nav-bar-mobile:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    height: 56px

  logo-badge:
    backgroundColor: "{colors.brand-pink}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"

  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.ui-label}"
    rounded: "{rounded.full}"
    padding: "12px 20px"
    height: 40px

  button-secondary:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.ui-label}"
    rounded: "{rounded.full}"
    padding: "12px 20px"
    height: 40px
    borderColor: "{colors.border-strong}"

  button-tonal:
    backgroundColor: "{colors.surface-subtle}"
    textColor: "{colors.ink}"
    typography: "{typography.ui-label}"
    rounded: "{rounded.full}"
    height: 44px

  icon-button-dark:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    size: 44px

  icon-button-light:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    size: 44px

  icon-button-card:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    size: 32px

  hero-band:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.canvas}"
    typography: "{typography.display-hero}"
    rounded: "{rounded.hero}"
    padding: "48px 40px"

  search-hero:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    placeholderColor: "{colors.placeholder}"
    typography: "{typography.body-md}"
    rounded: "{rounded.full}"
    padding: "11px 16px"
    height: 56px
    width: 520px

  search-header:
    backgroundColor: "{colors.surface-subtle}"
    textColor: "{colors.ink}"
    placeholderColor: "{colors.placeholder}"
    typography: "{typography.body-md}"
    rounded: "{rounded.full}"
    padding: "7px 12px"
    height: 44px

  category-rail-item:
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    iconSize: 24px
    height: 56px

  section-eyebrow-line:
    textColor: "{colors.subtle}"
    typography: "{typography.body-md}"

  link-see-all:
    textColor: "{colors.ink}"
    typography: "{typography.ui-label}"
    textDecoration: underline

  product-card:
    backgroundColor: "transparent"
    textColor: "{colors.body}"
    typography: "{typography.body-md}"
    rounded: "{rounded.lg}"
    padding: "{spacing.xs}"

  product-image-tile:
    backgroundColor: "{colors.canvas}"
    overlayColor: "{colors.image-tint}"
    rounded: "{rounded.xl}"
    padding: "{spacing.xl}"

  ribbon-watching:
    backgroundColor: "{colors.pop}"
    textColor: "{colors.ink}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
    height: 20px

  ribbon-trending:
    backgroundColor: "{colors.accent-subtle}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
    height: 20px

  ribbon-discount:
    backgroundColor: "{colors.discount-badge}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
    height: 20px

  price-current:
    textColor: "{colors.body}"
    typography: "{typography.price}"

  price-old:
    textColor: "{colors.placeholder}"
    typography: "{typography.price}"
    textDecoration: line-through

  installment-link:
    textColor: "{colors.subtle}"
    typography: "{typography.caption}"
    textDecoration: underline

  store-count:
    textColor: "{colors.subtle}"
    typography: "{typography.body-sm}"

  carousel-arrow:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    size: 44px
    shadow: "0px 2px 4px 0px rgba(0, 0, 0, 0.1)"

  tab:
    textColor: "{colors.subtle}"
    activeTextColor: "{colors.ink}"
    activeIndicator: "2px {colors.ink}"
    typography: "{typography.ui-label}"
    rounded: "{rounded.sm}"
    padding: "{spacing.xs}"
    height: 36px

  filter-chip:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: "7px 12px"
    height: 40px
    borderColor: "{colors.hairline}"

  filter-chip-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: "2px 8px 2px 12px"
    height: 28px

  category-chip-image:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: "7px 12px"
    height: 56px
    borderColor: "{colors.hairline}"
    imageSize: 44px

  offers-band:
    backgroundColor: "{colors.surface-subtle}"

  offer-row:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.body}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    borderColor: "{colors.hairline}"
    height: 94px

  offer-row-promoted:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.body}"
    rounded: "{rounded.lg}"
    borderColor: "{colors.accent}"

  offer-title-link:
    textColor: "{colors.offer-link}"
    typography: "{typography.body-sm}"

  offer-price:
    textColor: "{colors.ink}"
    typography: "{typography.price-offer}"

  badge-promoted:
    backgroundColor: "{colors.accent-strong}"
    textColor: "{colors.on-primary}"
    typography: "{typography.badge}"
    rounded: "{rounded.xs}"
    padding: "0px 4px"
    height: 16px

  badge-lowest-price:
    backgroundColor: "{colors.positive-badge}"
    textColor: "{colors.ink}"
    typography: "{typography.badge}"
    rounded: "{rounded.xs}"
    padding: "0px 4px"
    height: 16px

  gallery-thumbnail:
    backgroundColor: "{colors.canvas}"
    rounded: "{rounded.lg}"
    borderColor: "{colors.hairline}"
    size: 60px

  gallery-main:
    overlayColor: "{colors.image-tint}"
    rounded: "{rounded.lg}"
    padding: "{spacing.xxl}"

  rating-stars:
    filledColor: "{colors.ink}"
    emptyColor: "{colors.hairline}"
    size: 16px

  article-card:
    textColor: "{colors.ink}"
    typography: "{typography.section-heading}"
    imageRounded: "{rounded.xl}"

  value-tile:
    backgroundColor: "{colors.surface-container}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"

  eyebrow-label:
    textColor: "{colors.ink}"
    typography: "{typography.eyebrow}"

  link-inline:
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    textDecoration: underline

  footer:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body-sm}"
    padding: "80px 0px 40px"

  watchlist-dock:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.canvas}"
    typography: "{typography.label-sm}"
    rounded: "8px 8px 0px 0px"
    height: 44px
    width: 360px

  modal:
    backgroundColor: "{colors.canvas}"
    rounded: "{rounded.xl}"
    padding: "{spacing.xxl}"
    scrim: "{colors.scrim}"

---

## Overview

PriceRunner is a price-comparison engine that has been absorbed into Klarna, and its interface shows it: the page runs on Klarna's design tokens (the CSS exposes both an older `--grayscale*` / `--brand*` ladder and Klarna's newer semantic `--colors-*` set), with Klarna's near-black **#0B051D** as the single colour that matters. The homepage opens on a huge `{hero-band}` — a 48px-radius slab of that ink, inset 40px from the edges of the viewport, carrying a condensed white headline and a white pill search field. Everything below is white.

The system is built for scanning prices, not for atmosphere. Colour almost never decorates; it **labels**. A product card can carry a lime "100+ watching" pill, a lavender "Trending" pill or a pale-red "-14%" pill. An offer row can carry a purple "Promoted" tab or a mint "Lowest price" tab. These are the only saturated marks on most screens, so they read instantly against the white and grey.

Shape language is soft and consistent: every control is a full pill, product photos sit on 24px-radius tiles, cards and offer rows use 16px, small status badges drop to 4px. There are almost no shadows — separation is done with a `{colors.hairline}` 1px border, the cool `{colors.surface-subtle}` grey, and the faint lavender `{colors.image-tint}` laid over every product photo.

**Key Characteristics:**
- One ink, `{colors.primary}` #0B051D, fills the hero, primary actions, active chips, the watchlist dock and the footer.
- White canvas with a cool grey `{colors.surface-subtle}` (#F3F3F5) for search fields and the full-width band behind the offer list.
- Colour is reserved for commerce signals: watching (lime), trending (lavender), discount (pale red), promoted (purple), lowest price (mint).
- Everything interactive is a full pill; product images sit on 24px tiles with a 5% lavender overlay.
- Condensed **Klarna Title** for the one hero headline; the rest of the interface is set in the operating system's UI font.
- Flat: cards and offer rows have no shadow; only floating carousel arrows use a small one.

## Colors

Source pages: pricerunner.com homepage, the search results page for "headphones", and the product page for Apple AirPods Pro 3 (UK site, December 2026). Values are computed styles and CSS custom properties read from the live pages.

### Brand & Accent

- **Klarna Black** (`{colors.primary}` — #0B051D): a near-black with a violet cast. Hero band, `{button-primary}`, the search submit circle, active filter chips, the "My products" dock, footer, every heading and every star. Hover darkens toward #1F192F, press to #282338 (measured on the search submit button).
- **Off-white** (`{colors.on-primary}` — #F9F8F5): text and icons on the ink — chip labels, footer copy, the search submit icon. Warmer than pure white, used instead of #FFFFFF on dark surfaces.
- **Klarna Pink** (`{colors.brand-pink}` — #FFA8CD): only in the logo badge (and the small "K" installment mark). It never fills a button.
- **Accent Purple** (`{colors.accent}` — #7039E2): the 1px border of a promoted offer row and the accent heading token.
- **Accent Purple Strong** (`{colors.accent-strong}` — #7B57D8): fill of `{badge-promoted}`; also the 3px focus ring on some header controls.
- **Accent Text** (`{colors.accent-text}` — #582FB4): the system's link/accent text token.
- **Lavender** (`{colors.accent-subtle}` — #E4E0F7): `{ribbon-trending}`, popular and rank ribbons.
- **Lime** (`{colors.pop}` — #CFF066): `{ribbon-watching}` — the "100+ watching" social-proof pill. The brightest colour on the page.

### Surface

- **Canvas** (`{colors.canvas}` — #FFFFFF): page, header, cards, offer rows, chips.
- **Subtle Grey** (`{colors.surface-subtle}` — #F3F3F5): header search field, mobile category pills, and the full-bleed band behind the offer list on product pages. Gray pills hover to #E9E9EB and press to #E0E0E1.
- **Container Grey** (`{colors.surface-container}` — #F8F7FA): the three "About PriceRunner" value tiles.
- **Image Tint** (`{colors.image-tint}` — rgba(102,102,153,0.05)): an absolutely positioned overlay on every product photo tile. On white it resolves to roughly #F7F7FA — a cool, slightly lavender grey that unifies product shots from different shops.
- **Hover / Press** (`{colors.surface-hover}` #F5F5F5 / `{colors.surface-press}` #EBEBEB): white controls (hero search pill, heart buttons, carousel arrows) on hover and press.
- **Hairline** (`{colors.hairline}` — #E2E2E7): borders of offer rows, chips, thumbnails, the tab divider, empty stars.
- **Strong Border** (`{colors.border-strong}` — #C4C3CA): the 1px inset ring of `{button-secondary}`.

### Text

- **Ink** (`{colors.ink}` — #0B051D): headings, links, nav, prices in offer rows. 19.9:1 on white.
- **Body** (`{colors.body}` — #282636): product titles, card prices, store names, tile headings. 14.8:1.
- **Secondary** (`{colors.secondary-text}` — #37363F): result counts like "(1000+)".
- **Subtle** (`{colors.subtle}` — #504F5F): meta text — store counts, shipping, eyebrow lines above sections, bylines, installment links, breadcrumbs. 8.0:1.
- **Placeholder** (`{colors.placeholder}` — #615F6D): search placeholders and struck-through old prices. 6.2:1.
- **Disabled** (`{colors.disabled}` — #94939E).
- **Offer Link Blue** (`{colors.offer-link}` — #285BB8): the merchant's own product title inside an offer row — the one place the UI uses a classic link blue. 6.4:1.

### Semantic & Commerce Signals

| Signal | Fill | Text | Where |
|---|---|---|---|
| Watching | `{colors.pop}` #CFF066 | ink | Product card ribbon, top-left of image |
| Trending | `{colors.accent-subtle}` #E4E0F7 | ink | Product card ribbon |
| Discount | `{colors.discount-badge}` #FFB8B8 | ink | "-14%" ribbon |
| Promoted | `{colors.accent-strong}` #7B57D8 | off-white | Tab on promoted offer row |
| Lowest price | `{colors.positive-badge}` #C1F4D1 | ink | Tab on cheapest offer row |
| Positive | `{colors.positive}` #06884A | — | In-stock, success |
| Negative | `{colors.negative}` #AE1D1D | — | Errors, danger buttons |
| Warning | `{colors.warning}` #FBC64D | — | Warnings |

Note that the sale price itself is **not** red: a discounted card shows the new price in `{colors.body}` and the old price struck through in `{colors.placeholder}`. The discount is communicated only by the pale-red ribbon.

## Typography

### Font Family

Three faces, used very unevenly:

- **Klarna Title** (700, condensed): only the homepage hero headline "Search, compare, save" — 64px on desktop and tablet, 52px on phones. Tall, tightly fitted, heavy.
- **Klarna Text** (700): a few page-level headings — the search results title ("You searched for…", 32px) and the "Products" heading (32px, -0.3px tracking) — plus breadcrumbs.
- **System UI stack** (`-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif`): everything else — body copy, product titles, prices, nav, chips, section headings and the product page title. Only weights 400, 500 and 700 appear.

### Hierarchy

| Token | Size | Weight | Line Height | Use |
|---|---|---|---|---|
| `{typography.display-hero}` | 64px | 700 | 62px | Homepage hero (Klarna Title) |
| `{typography.display-hero-mobile}` | 52px | 700 | 50px | Hero below 768px |
| `{typography.display-section}` | 44px | 700 | 48px | Editorial section title ("Inspiration") |
| `{typography.page-title}` | 32px | 700 | 40px | Search results title (Klarna Text) |
| `{typography.results-heading}` | 32px | 700 | 36px | "Products" heading, -0.3px tracking |
| `{typography.product-title}` | 28px | 700 | 32px | Product page h1 |
| `{typography.section-heading}` | 24px | 700 | 32px | Carousel / section headings, article titles (20px/24px on mobile) |
| `{typography.card-heading}` | 20px | 700 | 24px | Value tile titles |
| `{typography.body-md}` | 16px | 400 | 24px | Product card titles, hero subtitle, section eyebrow line |
| `{typography.ui-label}` | 16px | 500 | 20px | Nav links, tabs, buttons, "See all" links |
| `{typography.price}` | 16px | 500 | 20px | Card price and struck-through price |
| `{typography.price-offer}` | 16px | 700 | 20px | Price inside an offer row |
| `{typography.body-sm}` | 14px | 400 | 20px | Store counts, shipping, excerpts, category labels, footer links |
| `{typography.label-sm}` | 14px | 500 | 16px | Chips, ribbons, rating number, dock label |
| `{typography.caption}` | 12px | 400 | 16px | Installment lines on cards, legal footnotes |
| `{typography.badge}` | 12px | 500 | 16px | "Promoted", "Lowest price" |
| `{typography.eyebrow}` | 12px | 700 | 12px | "ABOUT PRICERUNNER" (uppercase) |

### Principles

- Hierarchy is weight-and-size only; there is no letter-spacing play except the -0.3px on the results heading.
- The condensed display face appears exactly once per page. Section headings are plain 24px bold system type, which keeps the long carousel-driven homepage calm.
- Prices are not oversized. A card price is 16px/500 — the same size as the product title — and an offer price is 16px/700. The comparison, not the number, is the hero.
- Uppercase is reserved for the 12px eyebrow label.

### Note on Font Substitutes

Klarna Title and Klarna Text are proprietary — do not ship them. For the hero, **Barlow Condensed** (700–800) or **Roboto Condensed** (700) give a similar tall, condensed silhouette; keep the line height just under the font size (≈0.97). For Klarna Text headings, **Inter** 700 is a close neutral substitute. The body already uses the system stack, so no substitute is needed there.

## Layout

### Spacing System

- **Base unit**: 4px. Token scale from the CSS: 4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 64 · 80.
- **Page gutter**: 40px from 768px up; on phones 20px on the homepage and 16px on product pages.
- **Hero padding**: 48px 40px (40px 16px on phones); inner content max-width 984px with a 32px gap between headline block and search.
- **Grid gaps**: 16px between product tiles in results; 8px inner padding in product cards; 24px padding inside image tiles; 32px inside the product-page main image panel and modals.
- **Footer**: 40px top margin, 80px top padding, 40px bottom padding.

### Grid & Container

- Content spans the viewport minus the 40px gutters up to a **1680px** maximum (measured at 1920px, centred).
- Homepage: full-width carousels of ~210px product cards (218px slots) that peek off the right edge, with a 44px arrow button. Editorial and value sections are 3-up.
- Search results: a ~1020px main column (at 1440px) holding a **3-column** product grid with 16px gaps; the right side is left as a rail.
- Product page: gallery (60px thumbnail strip + 340px main image) on the left, title block on the right; below it, tabs and a full-bleed grey band containing full-width offer rows.

### Whitespace Philosophy

Dense inside, airy between. Offer rows are only ~94px tall and stack with small gaps, product cards pack tightly in carousels, but each homepage section is introduced by a one-line grey eyebrow sentence and a 24px heading with generous space above. The grey band behind the offer list does the grouping that a container border would otherwise do.

### Responsive Strategy

#### Breakpoints

Main media queries in the CSS: 768px, 1024px and 1536px (plus minor ones at 550px and 1200px).

| Name | Width | Key Changes |
|---|---|---|
| Mobile | < 768px | 16–20px gutters; 56px header with hamburger, centred logo and search icon; hero headline 52/50px, hero padding 40px 16px; section headings 20/24px; category icon rail becomes horizontal grey pills ("Choose category ⌄"); ~135px cards; "My products" dock becomes a round dark heart button |
| Tablet | 768–1023px | 40px gutters; still the compact 56px header; hero headline back to 64/62px |
| Desktop | 1024–1535px | Full 76px header with inline nav (All categories ⌄ · Sale · Blogs · About us) and Sign in pill; inline grey search appears in the header on inner pages |
| Wide | ≥ 1536px | Content capped at 1680px and centred |

#### Touch Targets

Primary circles are 44px (search submit, product-page action buttons, carousel arrows). Pills are 40–44px tall. The 32px heart buttons on product cards and the 20px ribbons are below 44px — extend their hit area on touch.

#### Collapsing Strategy

The header collapses first (nav into a hamburger, search into an icon). The 14-item icon rail turns into scrollable grey pills. Carousels keep scrolling horizontally rather than wrapping. On product pages nothing in an offer row is dropped — the row restacks into a two-part card (~113px tall at 375px): logo, store name, rating and "Free shipping, 2–6 days" on the left with the price and chevron top-right; then a hairline divider inside the card; then the blue offer title (truncated) on the left and the pink "K" installment link on the right. The filter row becomes a horizontally scrolling strip that starts with the sort pill.

#### Image Behavior

Product photos are `object-fit: contain` on a square tile with 24px padding, so every shop's image is shown whole, centred, on the same tinted ground — never cropped. Editorial images are full-bleed inside a 24px-radius frame. Store logos are 40px squares supplied as round marks.

## Elevation & Depth

| Level | Treatment | Use |
|---|---|---|
| 0 | Flat on `{colors.canvas}` | Cards, offer rows, sections |
| 1 | 1px `{colors.hairline}` border | Offer rows, chips, thumbnails, sort button |
| 2 | `0 2px 4px rgba(0,0,0,0.1)` (shadow-s) | Carousel arrow buttons (shown on carousel hover) |
| 3 | `0 6px 12px rgba(0,0,0,0.1)` (shadow-m) | Floating menus |
| 4 | `0 12px 24px rgba(0,0,0,0.1)` (shadow-l) + `{colors.scrim}` | Dialogs (`{modal}`: 24px radius, 32px padding) |

Depth comes from fills, not shadows: the ink hero against white, the grey offer band behind white rows, and the faint lavender image tint.

## Shapes

### Border Radius Scale

| Token | Value | Use |
|---|---|---|
| `{rounded.xs}` | 4px | "Promoted" / "Lowest price" badges |
| `{rounded.sm}` | 8px | Tabs, top corners of the watchlist dock |
| `{rounded.md}` | 12px | In the token scale |
| `{rounded.lg}` | 16px | Product card container, offer rows, pre-owned row, thumbnails, product-page image panel |
| `{rounded.xl}` | 24px | Product image tiles, editorial images, value tiles, modals |
| `{rounded.xxl}` | 32px | In the token scale |
| `{rounded.hero}` | 48px | Hero band only (kept on mobile) |
| `{rounded.full}` | 9999px | Every button, chip, search field, ribbon and icon button (the site writes 99999px) |

Rule of thumb: controls are pills, images are 24px, rows and cards are 16px, labels are 4px.

## Components

### Buttons

**`button-primary`** — dark pill
- `{colors.primary}` fill, `{colors.on-primary}` text, `{typography.ui-label}`, 40px tall, 12px 20px padding.
- Hover #1F192F, press #282338 with `scale(0.97)`.
- The token set defines the primary button colour (#0B051D), a 100px radius and 16px/500 text; the 40px height and padding mirror the measured "Sign in" pill, and the hover/press values come from the dark search button.

**`button-secondary`** — the header "Sign in"
- White fill, ink text, 1px inset ring in `{colors.border-strong}`, 40px tall, 12px 20px padding.
- Hover fills with `{colors.surface-subtle}` and a radial ripple; press `scale(0.95)`.

**`button-tonal`** — grey pill
- `{colors.surface-subtle}` fill, 44px tall; hover #E9E9EB, press #E0E0E1. Used for the mobile category pills.

**`icon-button-dark` / `icon-button-light` / `icon-button-card`**
- 44px circles (dark search submit; white action buttons on the product page) and 32px white circles (the heart on product cards, 7px padding). Light ones hover #F5F5F5, press #EBEBEB with `scale(0.97)`.
- `{carousel-arrow}` is the same 44px white circle with the small shadow, faded in when the pointer is over the carousel.

### Search

**`search-hero`** — white pill inside the hero: 520×56px, 11px 16px padding, 12px gap, magnifier icon on the left, `{icon-button-dark}` on the right. Placeholder "What are you looking for today?" in `{colors.placeholder}`. Hover #F5F5F5.

**`search-header`** — on inner pages the header gains a grey `{colors.surface-subtle}` pill, 44px tall, ~594px wide, "Search products".

### Navigation

**`nav-bar`** — white, 76px tall on desktop. Logo lockup left (`{logo-badge}`: the pink "Klarna" badge, then the "PriceRunner" wordmark in ink), then "All categories ⌄", "Sale", "Blogs", "About us" in `{typography.ui-label}`; hover #37363F. On inner pages the header gets a 1px `{colors.hairline}` bottom border; the homepage header has none. Below 1024px it becomes `{nav-bar-mobile}`: 56px, hamburger left, logo centred, search icon right.

**`category-rail-item`** — 14 categories on the homepage (Home, Garden, Kids, Toys, Gaming, Electronics, Phones, Sound & TV, Photography, Clothing, Health, Sports, DIY, Mobility): a 24px line icon above a 14px label, 56px tall; the icon scales to 1.1 on hover.

**`tab`** — 16px/500 text buttons, 8px padding, 8px radius. Inactive `{colors.subtle}`, active `{colors.ink}` with a 2px ink bar underneath. A 1px `{colors.hairline}` rule closes the filter area.

### Product Cards

**`product-card`** — transparent 16px-radius container with 8px padding, stacked:
1. `{product-image-tile}` — square, white + `{colors.image-tint}` overlay, 24px radius, 24px padding, photo contained.
2. Ribbon at the top-left of the tile (`{ribbon-watching}`, `{ribbon-trending}` or `{ribbon-discount}`: 20px pills, 2px 8px padding, 14px text) and a 32px heart button at the top-right.
3. Title (`{typography.body-md}`, `{colors.body}`, two lines) with the rating (14px/500 number + 14px ink star) right-aligned on the first line.
4. Price (`{price-current}`, `{typography.price}`), with the old price struck through beside it (`{price-old}`) when discounted.
5. Installment line "Or 3 payments of £36.33¹" (`{installment-link}`, underlined).
6. Store count "9+ stores" (`{store-count}`).

### Offer List (signature component)

The product page's reason to exist. Sits on a full-bleed `{offers-band}` of #F3F3F5.

**Filter row** — a 44px round filter button, then `{filter-chip}` pills ("Price incl. delivery", "Pre-owned from **£120.30**"), and a "Recommended ⌄" sort pill aligned right. All white, 1px hairline, 40px tall, 14px/500.

**`offer-row`** — white, 1px `{colors.hairline}` border, 16px radius, ~94px tall, full column width. Left to right:
- 40px round store logo; store name (16px/500, `{colors.body}`) with a small star rating and review count below.
- The merchant's own product title (`{offer-title-link}`) in `{colors.offer-link}` blue (14px).
- Shipping ("Free shipping", "2–6 days") in 14px `{colors.subtle}`.
- Price (`{offer-price}`, `{typography.price-offer}`) with a 16px chevron; under it a pink "K" mark and "From £58.99/mo.¹" (12px/500, underlined, `{colors.subtle}`).

**`offer-row-promoted`** — same row with a 1px `{colors.accent}` border and a `{badge-promoted}` tab.

**Badges** — `{badge-promoted}` and `{badge-lowest-price}` are 16px tall, 4px radius, 12px/500, pinned near the right end of the row and straddling its top border, like a tab clipped onto the card.

**Pre-owned row** — a 54px white row (16px padding, 16px radius, hairline) reading "Available pre-owned from **£120.30**" with an underlined "Show 22 pre-owned products" link on the right.

### Filters on Results Pages

- **`category-chip-image`** — white pill, 56px tall, hairline border, 44px circular product image + 14px/500 label.
- **`filter-chip-active`** — ink pill, 28px tall, off-white 14px/500 label with a "×".
- "Clear filters" — 16px underlined ink link.

### Product Page Header

- Breadcrumb in 14px `{colors.subtle}` with "/" separators.
- Gallery: vertical strip of 60px `{gallery-thumbnail}` squares (16px radius, hairline; the last one shows "+6"), next to a 340px `{gallery-main}` panel (16px radius, 32px padding). A column of 44px white circles (watch, price alert, compare) floats over its right edge; a "1000+ watching" ribbon sits top-left.
- Title in `{typography.product-title}`; rating row "4.7 ★★★★½ (690) · Popularity 1 in Headphones" with 16px `{rating-stars}` (ink filled, hairline grey empty); "Compare prices from £163.49 to £297.90" in 14px subtle; a short description with an underlined "Read more".
- Tabs: Prices · Reviews · Price history · Product details · Features.

### Editorial & Trust

- **Section intro** — a one-line grey sentence (`{section-eyebrow-line}`, 16px `{colors.subtle}`) above a 24px bold heading; an underlined "See all …" link (`{link-see-all}`) on the right.
- **`article-card`** — 3-up; 24px-radius image (~16:9), 24px/32px bold title, "By Klarna" byline (14px/700 subtle), two-line excerpt (14px subtle).
- **`value-tile`** — 3-up, `{colors.surface-container}` fill, 24px radius, ~280px tall, a single line icon centred; below it a 20px bold title and 16px body with underlined inline links (`{link-inline}`). Introduced by the `{eyebrow-label}` "ABOUT PRICERUNNER".

### Footer

`{footer}` — full-width ink block: logo lockup (pink badge, off-white wordmark) and a short brand paragraph on the left, three link columns ("PriceRunner", "Learn more", "Partners & Advertisers") with 16px/700 headings and 14px links; links hover to #C7C6C4 with an underline. Copyright and social icons below a divider.

### Watchlist Dock

`{watchlist-dock}` — a 360×44px ink bar fixed to the bottom-right (40px from the edge) with 8px top corners: "My products" in white 14px/500 and a chevron. On phones it becomes a round ink button with a white heart.

### Interaction States

| State | Treatment |
|---|---|
| Hover (white control) | Fill #F5F5F5 |
| Press (white control) | Fill #EBEBEB, `scale(0.97)` |
| Hover (dark control) | #1F192F |
| Press (dark control) | #282338, `scale(0.97)` |
| Hover (text link) | Colour #6D6977, opacity 0.84 |
| Press (text link) | Opacity 0.68 |
| Hover (category icon) | `scale(1.1)` |
| Focus | 2px solid `{colors.ink}` outline, 2px offset (some header controls use a 3px #7B57D8 ring) |

## Do's and Don'ts

### Do
- Spend colour only on signals: watching, trending, discount, promoted, lowest price.
- Keep primary actions in `{colors.primary}` and use `{colors.on-primary}` (off-white) for text on it.
- Put every product photo on the same tinted 24px tile with `contain`, so mixed shop images look like one catalogue.
- Make controls full pills and rows/cards 16px.
- Use the grey `{colors.surface-subtle}` band to group lists instead of shadows or heavy borders.
- Show prices at body size; let rows, badges and order do the comparing.
- Underline text links (installments, "See all", "Read more", inline copy).

### Don't
- Don't colour sale prices red — the discount ribbon carries that message.
- Don't add drop shadows to cards or offer rows.
- Don't use the condensed display face for more than the one hero headline.
- Don't mix corner radii outside the scale (4 / 8 / 16 / 24 / 48 / pill).
- Don't use pure black (#000) for text — the ink is #0B051D.
- Don't copy the brand itself: the Klarna name, the pink Klarna logo badge, the PriceRunner wordmark and the Klarna Title / Klarna Text fonts are Klarna's. If you build on this system, replace `{colors.brand-pink}` and the logo with your own and use the substitute fonts above.
