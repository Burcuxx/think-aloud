import type { AboutPage, BlogPost, BlogPostSummary, TeacherTool } from '@/types/content'
import * as mock from '@/mocks/content'

/**
 * Editorial content. Served from src/mocks for now; when the CMS is chosen,
 * replace these bodies with API calls. Components only use this object.
 */
export const contentApi = {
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
