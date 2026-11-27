import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'

export const router = createRouter({
  // #/ URLs: GitHub Pages can't serve index.html for every path.
  history: createWebHashHistory(),
  scrollBehavior: (_to, _from, saved) => saved ?? { top: 0 },
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/blog', name: 'blog', component: () => import('./views/BlogListView.vue') },
    { path: '/blog/:slug', name: 'post', component: () => import('./views/BlogPostView.vue'), props: true },
    { path: '/about', name: 'about', component: () => import('./views/AboutView.vue') },
    { path: '/tools', name: 'tools', component: () => import('./views/ToolsView.vue') },
    { path: '/tools/prompt-cards', name: 'decks', component: () => import('./views/DeckLibraryView.vue') },
    { path: '/tools/prompt-cards/:id/edit', name: 'deck-edit', component: () => import('./views/DeckEditorView.vue'), props: true },
    {
      path: '/tools/prompt-cards/:id/play',
      name: 'deck-play',
      component: () => import('./views/DeckPlayView.vue'),
      props: true,
      meta: { immersive: true },
    },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('./views/NotFoundView.vue') },
  ],
})
