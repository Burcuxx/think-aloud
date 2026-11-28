# Think Aloud — architecture, CMS and database options

Status: **decided (Nov 2026): Strapi 5 + PostgreSQL**, set up in `backend/`. Directus may replace Strapi later.

Why not Directus right now: Directus 12 (MSCL licence) disables filtered permission rules without a licence key, e.g. "the public sees only published posts" or "a teacher sees only their own decks". Small organisations can apply for a free licence (Open Innovation Grant). Until a key is in hand, Strapi (MIT licence) has no such limits. The frontend reads content only through `frontend/src/api/content.ts`, so a later switch touches that file and the backend, not the pages.

## 1. What the system has to do

There are two kinds of data, and they behave very differently:

| | Editorial content | Teacher-made decks (tools) |
|---|---|---|
| Examples | Blog posts, About us, tool listings | Prompt-card decks, later spinners, word sorts… |
| Written by | You / a few editors | Every teacher who signs up |
| Write frequency | Low (a few times a week) | High (autosave while editing) |
| Shape | Fixed (title, body, cover, tags) | Flexible (stacks → cards → text/image/audio/video blocks, themes) |
| Needs | Rich-text editor, drafts, scheduling, SEO | User accounts, ownership, sharing links, media uploads |

A CMS is built for the left column. The right column is user-generated app data. The options below differ mainly in how well they handle **both**.

## 2. Target architecture

```
 ┌─────────────────────┐        REST (JSON)         ┌──────────────────────────┐
 │  Vue 3 frontend     │  ───────────────────────▶  │  Headless CMS + API      │
 │  (static, CDN)      │  /api/posts, /api/decks …  │  admin UI for editors     │
 │  frontend/          │                            │  auth for teachers        │
 └─────────────────────┘                            └────────────┬─────────────┘
                                                                  │
                                         ┌────────────────────────┴───────────┐
                                         │                                    │
                                 ┌───────▼────────┐                 ┌─────────▼─────────┐
                                 │  PostgreSQL    │                 │  Object storage    │
                                 │  (data)        │                 │  (images, audio)   │
                                 └────────────────┘                 └───────────────────┘
```

The frontend loads and saves all data in one place (`frontend/src/api/`). For now that code returns sample content and saves decks in the browser; connecting the backend means changing only those files.

## 3. CMS options

### Option A: Strapi (recommended)
Open-source headless CMS on Node.js. You define content types (Post, Page, Deck) in an admin UI and Strapi generates the REST API (GraphQL is an optional plugin).

- ✅ Generates the REST API we need, with filtering, pagination and populate options.
- ✅ Has a built-in **Users & Permissions** plugin for teacher sign-up/login (JWT), plus role rules (public reads posts; logged-in teachers manage only their own decks, with a small custom policy).
- ✅ Has a media library with upload providers for S3, Cloudflare R2 and Cloudinary.
- ✅ Has i18n (multilingual blog and pages), drafts & publish, and a rich-text "Blocks" editor. Our frontend renderer already uses that block format.
- ✅ Works with **PostgreSQL**, MySQL/MariaDB or SQLite.
- ⚠️ You host it yourself (or pay for Strapi Cloud). Major-version upgrades take some effort.
- ⚠️ The deck shape is deeply nested. Store it as a **JSON field** on a `Deck` type rather than modelling every card as a component, which is simpler and faster.

### Option B: Directus
Sits on top of any SQL database and gives you an admin app plus REST and GraphQL for every table.

- ✅ Very good for data-heavy apps. You own a plain SQL schema, so it's easy to leave later.
- ✅ Built-in auth, roles and file storage.
- ⚠️ Licence (BSL) is free only below a revenue threshold. Check the current terms.
- ⚠️ Blog editing is less polished than Strapi's out of the box.

### Option C: Payload CMS
A TypeScript-first CMS where you configure content in code. Works with PostgreSQL, MongoDB or SQLite.

- ✅ Very flexible, with strong access control written in code and a nice admin UI.
- ⚠️ Since v3 it runs inside a **Next.js** app. That means a React/Next server next to our Vue site. It works (we'd only use its REST API), but it adds a second framework to maintain.

### Option D: Hosted headless CMS (Storyblok, Sanity, Contentful)
SaaS: nothing to host, with excellent editing. Storyblok has a visual editor and an official Vue SDK.

- ✅ Best editing experience for the blog and pages, with zero maintenance.
- ❌ Not designed for thousands of teachers writing decks every few seconds. You'd hit API/seat pricing and have no user accounts.
- → Only makes sense **combined** with a separate backend for decks (see E).

### Option E: Custom API (+ optional CMS for the blog)
Write our own REST API (Node with Fastify/NestJS, or Laravel or Django) on PostgreSQL. Optionally pair it with D for editorial content.

- ✅ Full control over the deck API, real-time collaboration later, sharing and analytics.
- ❌ We build auth, an admin UI and media handling ourselves. Slowest start.
- A middle path is **Supabase**: hosted Postgres plus auth, file storage and an auto-generated REST API, with row-level security for "teachers only see their own decks".

### Recommendation
**Start with Strapi + PostgreSQL** (Option A). One system covers the blog, About us, tool listings, teacher accounts, decks and media. That's the fastest route to a working product with a real admin panel. Because the frontend only talks to `src/api/`, we can later move decks to a dedicated service (Option E) if they outgrow the CMS, without touching the UI.

## 4. Database options

| Database | Fit | Notes |
|---|---|---|
| **PostgreSQL** ✅ recommended | Excellent | Relational tables for users, decks and posts, plus **JSONB** for flexible card blocks and themes. That gives strict structure where it matters and flexibility where it doesn't. Full-text search for a deck/blog search. Supported by Strapi, Directus, Payload and Supabase. Managed hosting: Neon, Supabase, Railway, Render, DigitalOcean, AWS RDS. |
| MySQL / MariaDB | Good | Works with Strapi and Directus, and is often cheaper on shared hosting. JSON support is weaker than Postgres JSONB (indexing and querying inside decks). |
| SQLite | Dev only | Zero setup, a single file, and Strapi's default for local development. Not suited to production with many concurrent teachers or multiple servers. |
| MongoDB | Possible, not ideal | Decks are natural documents, but Strapi and Directus don't support it (only Payload or a custom API). Users, ownership, sharing and blog relations are relational, which Postgres handles better. |

**Media files never go in the database.** Images and audio go to object storage (S3, Cloudflare R2 or Cloudinary), and the database stores only the URL. This also removes the ~5 MB browser-storage limit the local mode has today.

### Proposed data model (PostgreSQL / Strapi content types)

```
users            id, email, password_hash, display_name, role (teacher|editor|admin), created_at
decks            id (uuid), owner_id → users, title, description, level, tags text[],
                 theme jsonb, play jsonb, stacks jsonb,          -- stacks → cards → blocks
                 visibility (private|link|public), share_slug, created_at, updated_at
posts            id, slug (unique), title, excerpt, body jsonb (rich-text blocks), cover_id → media,
                 author_id → authors, tags, status (draft|published), published_at
authors          id, name, role, avatar_id → media
pages            id, key ('about', …), title, intro, body jsonb, team jsonb
tools            id, slug, name, summary, icon, route, status, sort_order
media            id, url, mime, size, alt, owner_id → users
```

The `stacks` JSON mirrors `frontend/src/types/deck.ts` exactly, so the API can store and return a deck without reshaping it. If we later need analytics per card, or sharing of single stacks, we can promote stacks and cards to their own tables.

## 5. REST API contract

Proposed endpoints, to be wired into `frontend/src/api/` once the backend exists. Strapi returns `{ data, meta }` envelopes, so we either add a thin response transform there or map the shape in `src/api/content.ts`.

**Public (no login)**

| Method | Path | Returns |
|---|---|---|
| GET | `/api/posts?tag=speaking` | `BlogPostSummary[]` (add paging once there are many posts) |
| GET | `/api/posts/:slug` | `BlogPost` |
| GET | `/api/pages/about` | `AboutPage` |
| GET | `/api/tools` | `TeacherTool[]` |
| GET | `/api/shared/decks/:shareSlug` | `Deck` (read-only, for students opening a link) |

**Teacher (Bearer token)**

| Method | Path | Notes |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Returns `{ jwt, user }` |
| GET | `/api/decks` | The caller's decks |
| GET | `/api/decks/:id` | Owner only |
| PUT | `/api/decks/:id` | **Upsert** the whole deck. The client generates ids, so create and save are the same call and autosave stays simple. |
| DELETE | `/api/decks/:id` | Owner only |
| POST | `/api/decks/:id/share` | Creates or rotates `share_slug`, sets visibility |
| POST | `/api/upload` | multipart → `{ id, url }`. The editor will call this instead of embedding data URLs. |

## 6. Hosting sketch (low cost to start)

- Frontend: static build (`npm run build`) on Netlify, Vercel or Cloudflare Pages (free tiers).
- Strapi: Railway, Render, a DigitalOcean droplet or Strapi Cloud.
- PostgreSQL: Neon or Supabase (free tiers), or the same provider as Strapi.
- Media: Cloudflare R2 or Cloudinary (free tiers).

## 7. Questions to decide together

1. **Accounts:** should teachers sign up and keep decks online, or is browser-only storage plus file export enough for version 1?
2. **Sharing:** do students need to open a deck on their own devices through a link (homework, breakout rooms)?
3. **Editors:** who writes the blog? One person or a team with draft/review?
4. **Languages:** should the site itself be multilingual (e.g. English + Turkish)? Strapi i18n handles this.
5. **Budget & ops:** are you comfortable self-hosting a Node server, or do you prefer fully managed (Strapi Cloud, or Supabase + a hosted CMS)?
