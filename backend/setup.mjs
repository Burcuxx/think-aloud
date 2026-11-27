// Creates the Think Aloud tables, public read permissions and sample content in Directus.
// Safe to run more than once: anything that already exists is left alone.
// Run with: docker compose run --rm setup
import { readFile } from 'node:fs/promises'

const URL = process.env.DIRECTUS_URL ?? 'http://localhost:8055'
const content = JSON.parse(await readFile(new globalThis.URL('./content.json', import.meta.url), 'utf8'))

let token = ''

async function api(method, path, body) {
  const res = await fetch(URL + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const text = await res.text()
  const json = text ? JSON.parse(text) : {}
  if (!res.ok) throw new Error(`${method} ${path} → ${res.status}: ${json.errors?.[0]?.message ?? text}`)
  return json.data
}

// ---------- Field helpers ----------
const id = { field: 'id', type: 'integer', meta: { hidden: true, readonly: true }, schema: { is_primary_key: true, has_auto_increment: true } }
const sort = { field: 'sort', type: 'integer', meta: { hidden: true } }
const text = (field, opts = {}) => ({ field, type: 'string', meta: { interface: 'input', width: 'half', ...opts.meta }, schema: { is_nullable: !opts.required, ...opts.schema } })
const longText = (field, note) => ({ field, type: 'text', meta: { interface: 'input-multiline', note } })
const markdown = (field) => ({ field, type: 'text', meta: { interface: 'input-rich-text-md', note: 'Markdown' } })
const image = (field) => ({ field, type: 'uuid', meta: { interface: 'file-image', special: ['file'] } })

const COLLECTIONS = [
  {
    collection: 'team_members',
    meta: { icon: 'group', note: 'People shown on the About page and as blog authors', sort_field: 'sort', display_template: '{{name}}' },
    fields: [id, sort, text('name', { required: true }), text('role'), longText('bio'), image('avatar')],
  },
  {
    collection: 'posts',
    meta: { icon: 'article', note: 'Blog posts', archive_field: 'status', archive_value: 'archived', unarchive_value: 'draft', display_template: '{{title}}' },
    fields: [
      id,
      {
        field: 'status',
        type: 'string',
        meta: {
          interface: 'select-dropdown',
          width: 'half',
          options: { choices: [{ text: 'Published', value: 'published' }, { text: 'Draft', value: 'draft' }, { text: 'Archived', value: 'archived' }] },
        },
        schema: { default_value: 'draft', is_nullable: false },
      },
      { field: 'published_at', type: 'date', meta: { interface: 'datetime', width: 'half' } },
      text('title', { required: true, meta: { width: 'full' } }),
      text('slug', { required: true, meta: { note: 'Part of the address, e.g. my-first-post' }, schema: { is_unique: true } }),
      { field: 'author', type: 'integer', meta: { interface: 'select-dropdown-m2o', width: 'half', special: ['m2o'], options: { template: '{{name}}' } } },
      longText('excerpt', 'One or two sentences shown in the post list'),
      image('cover_image'),
      { field: 'tags', type: 'json', meta: { interface: 'tags', special: ['cast-json'] } },
      markdown('body'),
    ],
  },
  {
    collection: 'about',
    meta: { icon: 'info', note: 'The About us page', singleton: true },
    fields: [id, text('title', { meta: { width: 'full' } }), longText('intro'), markdown('body')],
  },
  {
    collection: 'tools',
    meta: { icon: 'construction', note: 'Teacher tools listed on the site', sort_field: 'sort', display_template: '{{name}}' },
    fields: [
      id,
      sort,
      text('name', { required: true }),
      text('slug', { required: true, schema: { is_unique: true } }),
      longText('summary'),
      text('icon', { meta: { note: 'An emoji' } }),
      text('route', { meta: { note: 'Page address inside the site, e.g. /tools/prompt-cards. Leave empty if not live yet.' } }),
      {
        field: 'status',
        type: 'string',
        meta: { interface: 'select-dropdown', width: 'half', options: { choices: [{ text: 'Live', value: 'live' }, { text: 'Coming soon', value: 'coming-soon' }] } },
        schema: { default_value: 'coming-soon' },
      },
    ],
  },
]

const RELATIONS = [
  { collection: 'posts', field: 'author', related_collection: 'team_members', schema: { on_delete: 'SET NULL' } },
  { collection: 'posts', field: 'cover_image', related_collection: 'directus_files', schema: { on_delete: 'SET NULL' } },
  { collection: 'team_members', field: 'avatar', related_collection: 'directus_files', schema: { on_delete: 'SET NULL' } },
]

// What anyone visiting the site may read. Drafts and archived posts stay private.
const PUBLIC_READ = [
  { collection: 'posts', permissions: { status: { _eq: 'published' } } },
  { collection: 'team_members' },
  { collection: 'about' },
  { collection: 'tools' },
  { collection: 'directus_files' },
]

// ---------- Run ----------
token = (await api('POST', '/auth/login', { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD })).access_token

const existing = new Set((await api('GET', '/collections')).map((c) => c.collection))
for (const c of COLLECTIONS) {
  if (existing.has(c.collection)) {
    console.log(`= ${c.collection} already exists`)
    continue
  }
  await api('POST', '/collections', { ...c, schema: {} })
  console.log(`+ ${c.collection}`)
}

const relations = await api('GET', '/relations')
for (const r of RELATIONS) {
  if (relations.some((x) => x.collection === r.collection && x.field === r.field)) continue
  await api('POST', '/relations', r)
  console.log(`+ relation ${r.collection}.${r.field}`)
}

const [publicPolicy] = await api('GET', '/policies?filter[name][_eq]=$t:public_label&fields=id')
const granted = await api('GET', `/permissions?filter[policy][_eq]=${publicPolicy.id}&filter[action][_eq]=read&fields=collection&limit=-1`)
for (const p of PUBLIC_READ) {
  if (granted.some((g) => g.collection === p.collection)) continue
  await api('POST', '/permissions', { policy: publicPolicy.id, action: 'read', fields: ['*'], permissions: p.permissions ?? {}, collection: p.collection })
  console.log(`+ public can read ${p.collection}`)
}

// Sample content, only into empty tables.
const isEmpty = async (collection) => (await api('GET', `/items/${collection}?limit=1&fields=id`)).length === 0

if (await isEmpty('team_members')) {
  await api('POST', '/items/team_members', content.team.map((m, i) => ({ ...m, sort: i + 1 })))
  console.log(`+ ${content.team.length} team member(s)`)
}
if (await isEmpty('tools')) {
  await api('POST', '/items/tools', content.tools.map((t, i) => ({ ...t, sort: i + 1 })))
  console.log(`+ ${content.tools.length} tools`)
}
if (await isEmpty('posts')) {
  const team = await api('GET', '/items/team_members?fields=id,name&limit=-1')
  await api(
    'POST',
    '/items/posts',
    content.posts.map(({ author, publishedAt, ...p }) => ({
      ...p,
      status: 'published',
      published_at: publishedAt,
      author: team.find((m) => m.name === author)?.id ?? null,
    })),
  )
  console.log(`+ ${content.posts.length} posts`)
}
const about = await api('GET', '/items/about')
if (!about?.title) {
  await api('PATCH', '/items/about', content.about)
  console.log('+ about page')
}

console.log(`\nDone. Open ${process.env.PUBLIC_URL ?? 'http://localhost:8055'} to edit content.`)
