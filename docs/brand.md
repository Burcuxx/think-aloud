# Think Aloud brand

Reference: `docs/brand/logo-reference.png` (taken from the Malta Trademark Register entry).

## Logo

- **Mark:** two overlapping speech bubbles with thought dots. `frontend/src/components/brand/LogoMark.vue` (component) and `frontend/public/favicon.svg` (favicon).
- **Lock-ups:** `BrandLogo.vue`, with `layout="horizontal"` (header) or `"stacked"`, an optional `tagline`, and `inverse` for dark backgrounds.
- The SVG is a **redraw** from a screenshot of the register entry. When the original artwork is available (SVG, AI, EPS or a high-resolution PNG), replace the paths in `LogoMark.vue` and `favicon.svg` with it.
- On dark backgrounds, place the mark on a white tile (`inverse` does this), because its navy centre disappears on navy.
- Don't recolour, stretch or rotate the mark, and leave space around it equal to the small dot's diameter.

## Colours

| Token | Hex | Use |
|---|---|---|
| `--brand-navy` | `#2B3189` | Primary: wordmark, headings accents, primary buttons, footer |
| `--brand-sky` | `#1A9DE1` | Highlights, card accents, focus |
| `--brand-cyan` | `#13A2E8` | Secondary highlight, gradients |
| `--brand-magenta` | `#9D50A0` | Eyebrows/taglines, secondary accents |
| `--brand-gradient` | sky → magenta | Header/footer rule, one highlighted word, hover states |

For accessibility, use navy for text on white (contrast 11:1). Sky blue and magenta are fine for large text, icons and fills, but not for small body text on white.

## Typography

- The wordmark and tagline use wide, geometric uppercase lettering. On the site this is set in **Lexend** (bold, tracked +0.12em for "THINK ALOUD"; regular, tracked +0.3em for "YOUR THOUGHTS INTO WORDS").
- UI and body text: Lexend. It was designed for reading fluency, which suits a language-learning brand.

## Voice

- Tagline: **Your thoughts into words.**
- Warm, practical, teacher-to-teacher. Short sentences, concrete classroom examples.
