---
name: "MAROC IMMO — Design System"
description: "Premium Moroccan real estate marketplace design system pairing deep navy authority with warm gold accents and crisp European editorial clarity."
---

## Overview

MAROC IMMO embodies a trustworthy, high-craft Moroccan real estate marketplace inspired by modern European property platforms and SaaS management tools. The interface balances warm architectural hospitality with institutional clarity—serving property seekers (Clients), property owners (Propriétaires), and platform moderators (Administrateurs) across public discovery pages and structured operational dashboards.

The visual direction is **Corporate / Modern** with **Minimalist** restraint: generous whitespace, large high-resolution Moroccan architectural photography, crisp typographic hierarchy, smooth rounded cards, and subtle ambient elevation. French is the primary interface language with seamless Arabic (`AR`) and English (`EN`) switching.

## Colors

The palette preserves MAROC IMMO's exact brand identity: deep navy blue (`#142B4A`) for structural authority and primary actions, paired with warm gold (`#C89B55`) for prestige accents, verified badges, and highlights. Surfaces use cool alabaster (`#F7F8FA`) as the canvas ground and pure white (`#FFFFFF`) for elevated cards and panels.

- **Primary (`#142B4A`)**: Deep navy blue used for primary CTAs, active navigation states, and brand headers. Paired with `#FFFFFF` (`on-primary`).
- **Secondary (`#C89B55`)**: Warm Moroccan gold used for featured accents, premium badges, and secondary highlights. Paired with `#281800` (`on-secondary`) for WCAG AA contrast.
- **Surfaces & Text**: Canvas background `#F7F8FA` and card surface `#FFFFFF`, paired with deep slate `#202938` (`on-surface`) and `#545F72` (`on-surface-variant`) for secondary metadata, alongside `#788397` (`muted-text`) for subtle captions and dividers.
- **Semantic Status**: Success (`#168A5B`), Warning (`#E69A24`), and Error (`#D64545`) are strictly reserved for listing approval states, inquiry statuses, and validation feedback.

```yaml
colors:
  primary: "#142B4A"
  on-primary: "#FFFFFF"
  primary-container: "#EBF1FF"
  on-primary-container: "#021C3A"
  secondary: "#C89B55"
  on-secondary: "#281800"
  secondary-container: "#FFEEDB"
  on-secondary-container: "#442C00"
  background: "#F7F8FA"
  on-background: "#202938"
  surface: "#FFFFFF"
  on-surface: "#202938"
  surface-container-low: "#F7F8FA"
  surface-container: "#EFF0F9"
  surface-container-high: "#E0E2EB"
  on-surface-variant: "#545F72"
  muted-text: "#788397"
  outline: "#C4C6CE"
  outline-variant: "#E0E2EB"
  success: "#168A5B"
  on-success: "#0B0B0B"
  success-container: "#C0FFD8"
  on-success-container: "#002112"
  warning: "#E69A24"
  on-warning: "#2A1800"
  warning-container: "#FFEEDD"
  on-warning-container: "#2A1800"
  error: "#D64545"
  on-error: "#0A0A0A"
  error-container: "#FFEDEB"
  on-error-container: "#410005"
```

## Typography

MAROC IMMO pairs **Manrope** for geometric, confident headings and property prices with **Instrument Sans** for clean, highly legible UI labels, filters, and property descriptions, and **Spline Sans Mono** for property references (`REF-CASA-1042`) and tabular metrics. All currency figures (MAD), surface areas (`m²`), and table columns use `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Manrope"
    fontSize: 48px
    fontWeight: 800
    lineHeight: 56px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Manrope"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 40px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Manrope"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Manrope"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-sm:
    fontFamily: "Manrope"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.15px
  title-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.3px
```

## Layout & Spacing

The public marketplace uses a **Fixed-Max-Width Grid** (`1280px` max container with `24px` page margins on desktop and `16px` on mobile) and a 12-column responsive layout. Dashboards use a persistent `260px` left `<aside>` sidebar on desktop (collapsible drawer on tablet/mobile) paired with a fluid `flex-1` main workspace. All spacing follows a strict `4px` / `8px` rhythm.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Cards, filter sidebars, and dashboard panels sit on pure white `#FFFFFF` (`surface`) over the `#F7F8FA` (`background`) canvas. Depth is conveyed through subtle `1px` `outline-variant` (`#E0E2EB`) hairline borders combined with soft ambient shadows (`0 4px 20px -2px rgba(20, 43, 74, 0.06)`). Interactive cards lift gently on hover without heavy drop shadows.

## Shapes

MAROC IMMO uses clean, approachable European-style rounded corners: `8px` (`DEFAULT`) for inputs and buttons, `12px` (`md`) for property cards and dashboard stat cards, `16px` (`lg`) for modals and hero search bars, and `9999px` (`full`) for status badges and pills.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp and understated—interactive hover states settle in `150ms`, while drawers and modals decelerate smoothly in `250ms`. Only `transform`, `opacity`, and color properties are animated.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone**: Professional, reassuring, and clear—written in natural **French** (`Acheter`, `Louer`, `Déposer une annonce`, `En attente de validation`, `Approuvée et publiée`).
- **Numbers & Currency**: Moroccan Dirham formatted as `2 450 000 MAD` for sales and `14 500 MAD / mois` for rentals; surfaces in `m²`.
- **Status Clarity**: Every owner and admin listing displays an unmistakable status pill (`Brouillon`, `En attente`, `Approuvée`, `Publiée`, `Rejetée`, `Modifications demandées`, `Vendu`, `Loué`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
