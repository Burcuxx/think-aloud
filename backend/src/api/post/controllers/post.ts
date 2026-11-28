import { factories } from '@strapi/strapi';

// The public API must never return drafts. Strapi 5 lets any caller ask for them
// with ?status=draft, so force published content here. (Editors preview drafts
// in the admin panel, which does not use these routes.)
export default factories.createCoreController('api::post.post', () => ({
  async find(ctx) {
    ctx.query = { ...ctx.query, status: 'published' };
    return super.find(ctx);
  },
  async findOne(ctx) {
    ctx.query = { ...ctx.query, status: 'published' };
    return super.findOne(ctx);
  },
}));
