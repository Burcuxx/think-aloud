/** Editorial content (blog, about page, tool listings). Long text is Markdown. */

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
  /** Markdown */
  body: string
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
  /** Markdown */
  body: string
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
