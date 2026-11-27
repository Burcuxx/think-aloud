/**
 * Editorial content coming from the CMS (blog, about page, tool listings).
 *
 * Rich text uses a small block format (paragraph / heading / list / quote with
 * styled text runs). It mirrors the JSON that block-based CMS editors such as
 * Strapi's "Blocks" field produce, so the frontend can render CMS content
 * without shipping raw HTML.
 */

export interface TextRun {
  text: string
  bold?: boolean
  italic?: boolean
}

export type RichTextNode =
  | { type: 'paragraph'; children: TextRun[] }
  | { type: 'heading'; level: 2 | 3; children: TextRun[] }
  | { type: 'quote'; children: TextRun[] }
  | { type: 'list'; format: 'ordered' | 'unordered'; items: TextRun[][] }

export type RichText = RichTextNode[]

export interface Author {
  name: string
  role: string
  avatar?: string
}

export interface BlogPost {
  id: string
  slug: string
  title: string
  excerpt: string
  coverImage?: string
  tags: string[]
  author: Author
  publishedAt: string
  body: RichText
}

export type BlogPostSummary = Omit<BlogPost, 'body'>

export interface TeamMember {
  name: string
  role: string
  bio: string
  avatar?: string
}

export interface AboutPage {
  title: string
  intro: string
  body: RichText
  team: TeamMember[]
}

export interface TeacherTool {
  slug: string
  name: string
  summary: string
  icon: string
  /** Internal route for tools that are live; undefined = coming soon. */
  route?: string
  status: 'live' | 'coming-soon'
}
