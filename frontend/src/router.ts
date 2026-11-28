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

/*
 * After a new deploy, every page file gets a new name and the old ones are
 * deleted. A tab (or a phone's cached copy) opened before the deploy still asks
 * for the old names, so navigating fails silently. When that happens, reload
 * once at the page the visitor asked for, which loads the new version.
 */
const RELOAD_FLAG = 'think-aloud:reloaded-for-update'

function isStaleFileError(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err)
  return /dynamically imported module|Importing a module script failed|Unable to preload CSS/i.test(message)
}

function reloadOnce(path?: string): boolean {
  try {
    if (sessionStorage.getItem(RELOAD_FLAG)) return false // already tried: don't loop
    sessionStorage.setItem(RELOAD_FLAG, '1')
  } catch {
    return false // storage blocked: we couldn't stop a reload loop, so don't start one
  }
  if (path) window.location.hash = path
  window.location.reload()
  return true
}

router.onError((err, to) => {
  if (isStaleFileError(err)) reloadOnce(to.fullPath)
})

// Vite also reports failed preloads of page files directly.
window.addEventListener('vite:preloadError', (event) => {
  if (reloadOnce()) event.preventDefault()
})

router.afterEach(() => {
  try {
    sessionStorage.removeItem(RELOAD_FLAG)
  } catch {
    // ignore
  }
})
