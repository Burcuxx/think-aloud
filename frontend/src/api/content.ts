import type { AboutPage, Author, BlogPost, BlogPostSummary, TeacherTool, TeamMember } from '@/types/content'
import * as mock from '@/mocks/content'

/**
 * Editorial content. From the Strapi CMS when VITE_STRAPI_URL is set (see
 * backend/), otherwise from the sample content in src/mocks. Components only
 * use this object, so switching CMS later only changes this file.
 */
const STRAPI_URL = (import.meta.env.VITE_STRAPI_URL ?? '').replace(/\/$/, '')

// ----- Strapi REST -----
interface StrapiMedia {
  url: string
}
interface StrapiMember {
  name: string
  role: string | null
  bio: string | null
  avatar: StrapiMedia | null
}
interface StrapiPost {
  documentId: string
  slug: string
  title: string
  excerpt: string
  date: string
  tags: string[] | null
  body?: string
  cover: StrapiMedia | null
  author: Pick<StrapiMember, 'name' | 'role'> | null
}

async function get<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const qs = new URLSearchParams(params).toString()
  const res = await fetch(`${STRAPI_URL}/api${path}${qs ? `?${qs}` : ''}`)
  if (!res.ok) throw new Error(`Could not load content (${res.status})`)
  return ((await res.json()) as { data: T }).data
}

/** Uploaded files come back as /uploads/… paths on the Strapi server. */
const mediaUrl = (m: StrapiMedia | null) => (m ? (m.url.startsWith('http') ? m.url : STRAPI_URL + m.url) : undefined)

const POST_PARAMS = {
  'populate[author][fields][0]': 'name',
  'populate[author][fields][1]': 'role',
  'populate[cover][fields][0]': 'url',
}

function toPost(p: StrapiPost): BlogPost {
  const author: Author = { name: p.author?.name ?? 'Think Aloud', role: p.author?.role ?? '' }
  return {
    id: p.documentId,
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    tags: p.tags ?? [],
    publishedAt: p.date,
    coverImage: mediaUrl(p.cover),
    author,
    body: p.body ?? '',
  }
}

const strapi = {
  async listPosts(tag?: string): Promise<BlogPostSummary[]> {
    const posts = await get<StrapiPost[]>('/posts', { ...POST_PARAMS, sort: 'date:desc', 'pagination[pageSize]': '100' })
    return posts.map(toPost).filter((p) => !tag || p.tags.includes(tag))
  },
  async getPost(slug: string): Promise<BlogPost | null> {
    const [post] = await get<StrapiPost[]>('/posts', { ...POST_PARAMS, 'filters[slug][$eq]': slug })
    return post ? toPost(post) : null
  },
  async getAbout(): Promise<AboutPage> {
    const [about, members] = await Promise.all([
      get<{ title: string; intro: string | null; body: string | null }>('/about'),
      get<StrapiMember[]>('/team-members', { sort: 'order', 'populate[avatar][fields][0]': 'url' }),
    ])
    const team: TeamMember[] = members.map((m) => ({ name: m.name, role: m.role ?? '', bio: m.bio ?? '', avatar: mediaUrl(m.avatar) }))
    return { title: about.title, intro: about.intro ?? '', body: about.body ?? '', team }
  },
  async listTools(): Promise<TeacherTool[]> {
    const tools = await get<(TeacherTool & { route: string | null })[]>('/tools', { sort: 'order' })
    return tools.map((t) => ({ slug: t.slug, name: t.name, summary: t.summary, icon: t.icon, status: t.status, route: t.route ?? undefined }))
  },
}

// ----- Sample content -----
const sample = {
  async listPosts(tag?: string): Promise<BlogPostSummary[]> {
    return mock.posts.filter((p) => !tag || p.tags.includes(tag)).map(({ body: _body, ...summary }) => summary)
  },
  async getPost(slug: string): Promise<BlogPost | null> {
    return mock.posts.find((p) => p.slug === slug) ?? null
  },
  async getAbout(): Promise<AboutPage> {
    return mock.about
  },
  async listTools(): Promise<TeacherTool[]> {
    return mock.tools
  },
}

export const contentApi = STRAPI_URL ? strapi : sample
