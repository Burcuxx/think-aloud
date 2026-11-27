import type { AboutPage, BlogPost, TeacherTool, TeamMember } from '@/types/content'
import data from './content.json'

/** Sample content used until the CMS is connected. Also seeds the CMS (see backend/). */
const team: TeamMember[] = data.team

const authorOf = (name: string) => team.find((m) => m.name === name) ?? { name, role: '', bio: '' }

export const tools: TeacherTool[] = data.tools.map((t) => ({ ...t, route: t.route ?? undefined, status: t.status as TeacherTool['status'] }))

export const posts: BlogPost[] = data.posts.map((p) => ({ ...p, id: p.slug, author: authorOf(p.author) }))

export const about: AboutPage = { ...data.about, team }
