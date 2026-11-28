import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'

export const router = createRouter({
  // #/ URLs: GitHub Pages can't serve index.html for every path.
  history: createWebHashHistory(),
  scrollBehavior: (_to, _from, saved) => saved ?? { top: 0 },
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/blog', name: 'blog', component: () => import('./views/BlogListView.vue'), meta: { title: 'Blog' } },
    { path: '/blog/:slug', name: 'post', component: () => import('./views/BlogPostView.vue'), props: true },
    { path: '/about', name: 'about', component: () => import('./views/AboutView.vue'), meta: { title: 'About us' } },
    { path: '/tools', name: 'tools', component: () => import('./views/ToolsView.vue'), meta: { title: 'Teacher tools' } },
    { path: '/tools/prompt-cards', name: 'decks', component: () => import('./views/DeckLibraryView.vue'), meta: { title: 'Prompt cards' } },
    { path: '/tools/prompt-cards/:id/edit', name: 'deck-edit', component: () => import('./views/DeckEditorView.vue'), props: true },
    {
      path: '/tools/prompt-cards/:id/play',
      name: 'deck-play',
      component: () => import('./views/DeckPlayView.vue'),
      props: true,
      meta: { immersive: true },
    },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('./views/NotFoundView.vue'), meta: { title: 'Page not found' } },
  ],
})

/*
 * Accessibility on navigation (WCAG 2.4.2, 2.4.3): give every page its own
 * title, and after moving to a new page put keyboard/screen-reader focus on its
 * heading so the visitor hears where they are. Pages with a dynamic title (blog
 * post, deck) refine it with setPageTitle().
 */
const SITE = 'Think Aloud'
export function setPageTitle(title?: string) {
  document.title = title ? `${title} · ${SITE}` : `${SITE} — your thoughts into words`
}

let firstNavigation = true
router.afterEach((to, from, failure) => {
  if (failure) return
  setPageTitle(to.meta.title)
  if (firstNavigation) {
    firstNavigation = false
    return
  }
  if (to.path === from.path) return
  // Wait for the new page (and any data it loads) to render, then focus its heading.
  setTimeout(() => {
    const target = document.querySelector<HTMLElement>('#main h1') ?? document.getElementById('main')
    if (!target) return
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
    target.focus({ preventScroll: true })
  }, 150)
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
