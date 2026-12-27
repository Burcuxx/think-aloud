# Think Aloud

Interactive teaching tools for language teachers, with a blog and an about page.

The first tool is **Prompt cards**: teachers build flip-card decks that get students talking.

- **Any content on a card:** text, images (upload or link), audio (upload, link, or record from the mic) and video (YouTube, Vimeo or file). Mix several on one card.
- **Number of prompts:** set how many cards a stack has, paste prompts one per line, or draw only *N* cards per round.
- **Several stacks per deck** (e.g. *Who? / Where? / What happened?*). Toggle each stack on or off while presenting.
- **Click to flip.** Two flip styles: a face-down pile (reveal, then deal the next card) or continuous (every click flips to the next prompt).
- **Full design control:** 6 presets, 8 fonts (including dyslexia-friendly and high-legibility ones), size, weight, alignment, every colour, card-back patterns, card shape, corner radius, flip direction and speed. Stacks and individual cards can override colours.
- **Classroom extras:** speaking timer, progress counter, teacher notes, fullscreen, keyboard shortcuts (`Space` flip all, `←` back, `R` shuffle, `F` fullscreen, `1–9` flip one stack).
- **Library:** autosave, duplicate, delete, and download/import decks as files to share with colleagues.

## Accessibility

A floating accessibility button (bottom left, on every page) lets visitors change, for this browser:
text size (90–160%), high contrast, negative contrast, greyscale, light background, underlined links,
a readable font (Atkinson Hyperlegible) and stopping animations. Code: `src/composables/useAccessibility.ts`,
`src/components/layout/AccessibilityMenu.vue`, `src/styles/accessibility.css`.

## Project layout

```
frontend/   Vue 3 + Vite + TypeScript + Tailwind CSS 4 + Pinia + Vue Router
backend/    Strapi 5 CMS + PostgreSQL (Docker): blog, about page, team, tools
docs/       Architecture, CMS & database options, REST API contract, brand guide
```

The backend is a Strapi 5 CMS with PostgreSQL that runs locally in Docker. The live site uses sample content until the CMS is hosted. See **[docs/architecture.md](docs/architecture.md)** for the options that were compared and the reasons for this choice.

## Running the CMS (backend)

Needs Docker Desktop.

```bash
cd backend
cp .env.example .env     # fill in the secrets (openssl rand -base64 32)
docker compose up -d     # first start builds the image, takes a few minutes
```

Open http://localhost:1337/admin and create your admin account. On first start Strapi loads the sample content from `frontend/src/mocks/content.json` and lets the public read published posts, the About page, team members and tools. Drafts are never public.

Content types live in `backend/src/api/` (post, team-member, about, tool). Changes made in the admin's Content-Type Builder are saved there, so commit them.

## Running the frontend

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests (Vitest)
npm run build      # type-check + production build into dist/
```

Blog, about and tools content comes from Strapi when `VITE_STRAPI_URL` is set (copy `.env.example` to `.env`), otherwise from the sample content in `src/mocks/`. The GitHub Pages build uses the sample content until the CMS runs on a public server. Decks are saved in the browser (localStorage, ~5 MB).

### Where things live

| Path | What |
|---|---|
| `src/types/deck.ts` | Deck → stacks → cards → blocks data model |
| `src/types/content.ts` | Blog, about page and tool listing types |
| `src/api/` | The only place data is loaded and saved: `content.ts` (blog, about, tools) and `decks.ts` (decks) |
| `src/composables/useStackPlayer.ts` | Flip/deal logic for one stack (unit-tested) |
| `src/components/cards/` | Card UI: flip card, faces, stack player, card editor, theme editor |
| `src/views/` | Pages: home, blog, about, tools, deck library, editor, presenter |
| `src/styles/tokens.css` | Design tokens (colours, fonts, radii, shadows) used by Tailwind |
| `src/styles/main.css` | Tailwind setup, base styles and a few shared component classes (`btn`, `pill`, `field`…) |

## Deployment (GitHub Pages)

`.github/workflows/deploy-pages.yml` runs the tests, builds the site and publishes it to GitHub Pages on every push to the default branch. You can also start it by hand from the **Actions** tab.

- Live URL: `https://<github-user>.github.io/think-aloud/`
- One-time setup: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
- GitHub Pages can't send every URL to `index.html`, so the site uses `#/` URLs (e.g. `/think-aloud/#/blog`).
