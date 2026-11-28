import fs from 'node:fs';
import type { Core } from '@strapi/strapi';

// What anyone visiting the site may read. Drafts are never public: the REST API
// only returns published posts unless a request asks for drafts with a token.
const PUBLIC_READ = [
  'api::post.post.find',
  'api::post.post.findOne',
  'api::team-member.team-member.find',
  'api::team-member.team-member.findOne',
  'api::tool.tool.find',
  'api::tool.tool.findOne',
  'api::about.about.find',
];

interface SeedContent {
  team: { name: string; role: string; bio: string }[];
  tools: { slug: string; name: string; summary: string; icon: string; route: string | null; status: string }[];
  posts: { slug: string; title: string; excerpt: string; tags: string[]; author: string; publishedAt: string; body: string }[];
  about: { title: string; intro: string; body: string };
}

async function grantPublicRead(strapi: Core.Strapi) {
  const role = await strapi.db.query('plugin::users-permissions.role').findOne({ where: { type: 'public' } });
  if (!role) return;
  const existing = await strapi.db
    .query('plugin::users-permissions.permission')
    .findMany({ where: { role: role.id, action: { $in: PUBLIC_READ } } });
  const have = new Set(existing.map((p: { action: string }) => p.action));
  for (const action of PUBLIC_READ.filter((a) => !have.has(a))) {
    await strapi.db.query('plugin::users-permissions.permission').create({ data: { action, role: role.id } });
  }
}

/** Load sample content (frontend/src/mocks/content.json) into an empty database. */
async function seed(strapi: Core.Strapi) {
  const file = process.env.SEED_FILE;
  if (!file || !fs.existsSync(file)) return;
  if ((await strapi.documents('api::team-member.team-member').count({})) > 0) return;

  const content: SeedContent = JSON.parse(fs.readFileSync(file, 'utf8'));
  const authors = new Map<string, string>();

  for (const [i, member] of content.team.entries()) {
    const doc = await strapi.documents('api::team-member.team-member').create({ data: { ...member, order: i } });
    authors.set(member.name, doc.documentId);
  }
  for (const [i, tool] of content.tools.entries()) {
    await strapi.documents('api::tool.tool').create({
      data: { ...tool, route: tool.route ?? undefined, status: tool.status as 'live' | 'coming-soon', order: i },
    });
  }
  for (const { author, publishedAt, ...post } of content.posts) {
    await strapi.documents('api::post.post').create({
      data: { ...post, date: publishedAt, author: authors.get(author) },
      status: 'published',
    });
  }
  await strapi.documents('api::about.about').create({ data: content.about });

  strapi.log.info(`Seeded ${content.team.length} team member(s), ${content.tools.length} tools, ${content.posts.length} posts and the About page.`);
}

export default {
  register() {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await grantPublicRead(strapi);
    await seed(strapi);
  },
};
