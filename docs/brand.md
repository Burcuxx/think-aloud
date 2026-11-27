# Think Aloud brand

Reference: `docs/brand/logo-reference.png` (taken from the Malta Trademark Register entry).

## Logo

- **Mark:** two overlapping speech bubbles with thought dots. `frontend/src/components/brand/LogoMark.vue` (component) and `frontend/public/favicon.svg` (favicon).
- **Lock-ups:** `BrandLogo.vue`, with `layout="horizontal"` (header) or `"stacked"`, an optional `tagline`, and `inverse` for dark backgrounds.
- The SVG is a **redraw** from a screenshot of the register entry. When the original artwork is available (SVG, AI, EPS or a high-resolution PNG), replace the paths in `LogoMark.vue` and `favicon.svg` with it.
- On dark backgrounds, place the mark on a white tile (`inverse` does this), because its navy centre disappears on navy.
- Don't recolour, stretch or rotate the mark, and leave space around it equal to the small dot's diameter.

## Design tokens

All colours, fonts, radii and shadows are defined once in `frontend/src/styles/tokens.css` (a Tailwind `@theme` block). Each token becomes a Tailwind utility and a CSS variable:

| Token | Value | Utility examples | Use |
|---|---|---|---|
| `--color-navy` | `#2B3189` | `bg-navy`, `text-navy` | Primary: wordmark, primary buttons, footer |
| `--color-sky` | `#1A9DE1` | `bg-sky`, `from-sky` | Highlights, card accents |
| `--color-cyan` | `#13A2E8` | `text-cyan` | Secondary highlight, gradients |
| `--color-magenta` | `#9D50A0` | `text-magenta`, `to-magenta` | Eyebrows/taglines, secondary accents |
| `--color-page` / `surface` / `surface-2` | blue-tinted neutrals | `bg-page`, `bg-surface` | Page and panel backgrounds |
| `--color-ink` / `muted` / `line` | text and borders | `text-ink`, `text-muted`, `border-line` | Body text, secondary text, dividers |
| `--radius-card`, `--radius-control` | 1rem, 0.625rem | `rounded-card`, `rounded-control` | Cards and panels, buttons and inputs |
| `--shadow-card`, `--shadow-float` | | `shadow-card`, `shadow-float` | Hover lift, floating cards |
| `--font-brand`, `--tracking-brand` | Lexend, 0.12em | `font-brand tracking-brand` | Wordmark |

Brand gradient: `bg-linear-to-r from-sky to-magenta` (header/footer rule, one highlighted word).

To change the brand, edit `tokens.css` only; every page picks it up.

Deck themes (the colours and fonts a teacher picks for a deck) are user data, not design tokens. They are applied at runtime as CSS variables (`--face-bg`, `--back-bg`…) in `frontend/src/utils/theme.ts`.

For accessibility, use navy for text on white (contrast 11:1). Sky blue and magenta are fine for large text, icons and fills, but not for small body text on white.

## Typography

- The wordmark and tagline use wide, geometric uppercase lettering. On the site this is set in **Lexend** (bold, tracked +0.12em for "THINK ALOUD"; regular, tracked +0.3em for "YOUR THOUGHTS INTO WORDS").
- UI and body text: Lexend. It was designed for reading fluency, which suits a language-learning brand.

## Voice

- Tagline: **Your thoughts into words.**
- Warm, practical, teacher-to-teacher. Short sentences, concrete classroom examples.
