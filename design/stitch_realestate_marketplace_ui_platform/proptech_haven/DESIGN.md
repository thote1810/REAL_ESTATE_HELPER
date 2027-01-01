---
name: PropTech Haven
colors:
  surface: '#f7f9fb'
  surface-dim: '#d8dadc'
  surface-bright: '#f7f9fb'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f4f6'
  surface-container: '#eceef0'
  surface-container-high: '#e6e8ea'
  surface-container-highest: '#e0e3e5'
  on-surface: '#191c1e'
  on-surface-variant: '#494454'
  inverse-surface: '#2d3133'
  inverse-on-surface: '#eff1f3'
  outline: '#7a7486'
  outline-variant: '#cac3d7'
  surface-tint: '#683dd9'
  primary: '#663ad7'
  on-primary: '#ffffff'
  primary-container: '#7f57f1'
  on-primary-container: '#fffcff'
  inverse-primary: '#cdbdff'
  secondary: '#643ad7'
  on-secondary: '#ffffff'
  secondary-container: '#7d57f1'
  on-secondary-container: '#fffbff'
  tertiary: '#835200'
  on-tertiary: '#ffffff'
  tertiary-container: '#a46800'
  on-tertiary-container: '#fffdff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e8ddff'
  primary-fixed-dim: '#cdbdff'
  on-primary-fixed: '#20005e'
  on-primary-fixed-variant: '#501ac1'
  secondary-fixed: '#e7deff'
  secondary-fixed-dim: '#cdbdff'
  on-secondary-fixed: '#1f005f'
  on-secondary-fixed-variant: '#4e1bc1'
  tertiary-fixed: '#ffddb8'
  tertiary-fixed-dim: '#ffb95f'
  on-tertiary-fixed: '#2a1700'
  on-tertiary-fixed-variant: '#653e00'
  background: '#f7f9fb'
  on-background: '#191c1e'
  surface-variant: '#e0e3e5'
typography:
  display-hero:
    fontFamily: Inter
    fontSize: 56px
    fontWeight: '800'
    lineHeight: 64px
    letterSpacing: -0.03em
  display-hero-mobile:
    fontFamily: Inter
    fontSize: 36px
    fontWeight: '800'
    lineHeight: 44px
    letterSpacing: -0.025em
  headline-xl:
    fontFamily: Inter
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: -0.025em
  headline-xl-mobile:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 22px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.015em
  headline-sm:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: 0em
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
    letterSpacing: 0em
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
    letterSpacing: 0em
  label-caps:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '700'
    lineHeight: 16px
    letterSpacing: 0.08em
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.01em
rounded:
  sm: 0.5rem
  DEFAULT: 1rem
  md: 1.5rem
  lg: 2rem
  xl: 3rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-mobile: 1rem
  margin: 2rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style
The brand voice is modern, reassuring, and effortlessly sophisticated—designed for discerning homebuyers, property investors, and top-tier real estate agents. The aesthetic merges contemporary SaaS clarity with architectural warmth, replacing legacy real estate clutter with generous breathing room, structured hierarchy, and refined micro-details.

The visual style is rooted in a vibrant modern minimalism: crisp porcelain cards float over subtle slate backdrops, anchored by an electric violet primary brand identity and soft golden accent moments. Layouts feel airy and luminous, evoking pristine floor plans and high-end residential spaces.

## Colors
The color architecture establishes an intentional visual hierarchy across marketing touchpoints and dense marketplace listings:

- **Primary Violet (`#7F57F1`)**: The core brand anchor used for primary call-to-actions, active navigation states, selected map pins, and price highlights.
- **Secondary Deep Violet (`#6C44DF`)**: The designated interaction state for primary elements on hover/focus, as well as the terminal tone in promotional gradients.
- **Brand Tint (`#F3F0FD`)**: A soft lilac background fill reserved for active pill states, badge backgrounds, and subtle highlight containers.
- **Tertiary Accent Gold (`#F59E0B`)**: Restricted primarily to hero highlights, rating indicators, and critical featured property tags. Pair with `#FDE68A` for delicate gradient transitions or soft badge fills.
- **Neutral Canvas (`#F8FAFC`)**: The ambient backdrop across the entire application, mitigating eye strain while preserving crisp distinction against pure white (`#FFFFFF`) card containers.
- **Border Neutral (`#E2E8F0`)**: A hairline boundary defining card boundaries, dividers, and input field outlines without creating harsh visual breaks.

## Typography
The system employs `Inter` throughout all touchpoints, leaning into optical clarity and neutral geometric forms:

- **Headings**: Display scales utilize tight negative tracking (`-0.02em` to `-0.03em`) and heavy weights (`700` to `800`) to evoke architectural structure, solidity, and authority.
- **Metadata & Form Labels**: Standardize on `label-caps`—an all-caps styling with expanded tracking (`0.08em`) and bold weight—for form labels, property specification tags (e.g., `BEDS`, `BATHS`, `SQFT`), and category overlines.
- **Body & Data**: Regular and medium weights (`400`, `600`) deliver optimal legibility across high-density property listings, filter sidebars, and financial calculators.

## Layout & Spacing
The layout adheres to a 12-column responsive fluid grid system designed to support dual marketplace views (split map/list grids and broad visual feeds):

- **Desktop (1200px+)**: 12 columns, `1.5rem` gutters, and `2rem` outer margins. Search filter bars maintain sticky top placement with generous vertical breathing room.
- **Tablet (768px - 1199px)**: 8 columns, `1.25rem` gutters, and `1.5rem` outer margins. Two-column property listing distribution.
- **Mobile (< 768px)**: 4 columns, `1rem` gutters, and `1rem` margins. Single-column card stacks with bottom-docked map/list toggles.
- **Rhythm**: Component interiors standardize on `space-md` (`1rem`) to `space-lg` (`1.5rem`) for padding, ensuring property photography receives ample separation from numerical specifications.

## Elevation & Depth
Elevation balances clean architectural outlines with luminous, tinted atmosphere:

- **Borders as First-Class Structure**: All baseline cards and form surfaces reside on a crisp `1px solid #E2E8F0` border, creating clear boundaries over the `#F8FAFC` foundation.
- **Violet-Tinted Ambient Shadows**:
  - `shadow-sm`: `0 1px 3px 0 rgba(127, 87, 241, 0.04), 0 1px 2px -1px rgba(15, 23, 42, 0.05)`. Applied to inactive cards, filter pills, and neutral buttons.
  - `shadow-md`: `0 4px 14px -2px rgba(127, 87, 241, 0.08), 0 2px 6px -2px rgba(15, 23, 42, 0.04)`. Applied to hovering cards, sticky filter bars, and standard modals.
  - `shadow-lg`: `0 12px 28px -4px rgba(127, 87, 241, 0.14), 0 4px 10px -3px rgba(15, 23, 42, 0.03)`. Applied to property gallery overlays, drawer sheets, and interactive price pins on active hover.
- **Hero Treatment**: Prominent hero banners leverage a directional gradient running from `#7F57F1` to `#4C1D95` (deep violet/purple) layered with soft radial lighting and warm `#F59E0B` / `#FDE68A` text and badge highlights.

## Shapes
The shape philosophy favors generous, welcoming contours that soften dense real estate data:

- **Large Surfaces (`rounded-3xl` / 24px)**: Applied to hero search containers, main listing card wrappers, and sheet drawers.
- **Medium Surfaces (`rounded-2xl` / 16px)**: Standard for property image thumbnails, interactive modals, filter popovers, and dashboard tiles.
- **Small Controls (`rounded-xl` / 12px to Full Pill)**: Used for search input fields, dropdown triggers, and buttons. Filter chips and status tags (e.g., "FOR SALE", "VERIFIED") use full pill radii (`9999px`) to maintain contrast with rectangular photo cards.

## Components

### Buttons
- **Primary**: Solid `#7F57F1` fill, `#FFFFFF` text, `rounded-xl` (12px), `shadow-sm`. On hover, transitions cleanly to `#6C44DF` with a subtle `shadow-md`.
- **Secondary / Ghost**: Pure white `#FFFFFF` surface with `1px solid #E2E8F0`, slate text (`#1E293B`). On hover, shifts to `#F3F0FD` fill with `#7F57F1` text and border.
- **Hero Accent Button**: `#F59E0B` fill, `#FFFFFF` bold text, designed specifically for conversion moments within deep purple hero containers.

### Form Inputs & Search Fields
- Enclosed in `rounded-xl` (12px) with a pure white background and `1px solid #E2E8F0`.
- Field labels strictly leverage `label-caps` in neutral slate (`#64748B`), positioned above the input with `space-xs` clearance.
- Focus state triggers an immediate border transition to `#7F57F1` accompanied by a `0 0 0 3px rgba(127, 87, 241, 0.15)` focus ring.
- Accompanied by minimalist Lucide line icons (18px) set in `#94A3B8`.

### Chips & Filter Pills
- Fully rounded pills (`rounded-full`) with a default background of `#FFFFFF` and a `1px solid #E2E8F0` border.
- Active/Selected state shifts to `#F3F0FD` background with a `#7F57F1` border and primary violet text.
- Count counters inside chips render in bold with a micro-badge circular treatment.

### Property Cards
- Base container built on `#FFFFFF` with `rounded-2xl` (16px) or `rounded-3xl` (24px) clipping.
- Features a `1px solid #E2E8F0` border and `shadow-sm`.
- Hover transition: shifts up by `2px` with an expanded violet-tinted `shadow-md` and `#CBD5E1` border tint.
- Image viewports feature an integrated heart-shaped favorite button (frosted glass backing with Lucide icon).
- Specs grid (beds, baths, square footage) divided by hairline vertical borders or bullet spacers using `label-caps` formatting.

### Checkboxes & Radio Buttons
- Checkbox squares are `rounded-md` (6px) with a `1.5px solid #CBD5E1` border.
- Checked state fills with `#7F57F1`, displaying a crisp white Lucide checkmark.
- Radio buttons feature standard circular geometry with a centered solid `#7F57F1` disk on selection.

### Map Pins & Markers
- Static marker: `#FFFFFF` pill with bold price text, `1px solid #E2E8F0`, and `shadow-md`.
- Selected/Hover marker: `#7F57F1` fill with `#FFFFFF` text, elevated with `shadow-lg` and slight scale enlargement (`scale-105`).