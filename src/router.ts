import { nextTick, ref } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import { pageMeta } from './shared/meta'
import { lang } from './lib/i18n'
import { site } from './lib/site'
import { calm, paint } from './lib/theme'
import Home from './views/Home.vue'

export const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: (to, from, saved) => saved ?? (to.hash ? { el: to.hash } : to.path === from.path ? undefined : { top: 0 }),
  routes: [
    { path: '/', component: Home },
    { path: '/projects', component: () => import('./views/Projects.vue') },
    { path: '/projects/:slug', name: 'project', component: () => import('./views/Project.vue') },
    { path: '/experience', component: () => import('./views/Experience.vue') },
    { path: '/resume', component: () => import('./views/Resume.vue') },
    { path: '/contact', component: () => import('./views/Contact.vue') },
    { path: '/freelance', component: () => import('./views/Freelance.vue') },
    { path: '/admin', component: () => import('./views/Admin.vue'), meta: { bare: true } },
    { path: '/private', redirect: '/admin' },
    { path: '/photography', redirect: '/' },
    { path: '/:all(.*)*', component: () => import('./views/NotFound.vue') },
  ],
})

/** Projet dont le nom et la capture glissent d'une page à l'autre */
export const travelling = ref('')
export const travel = (id: string, part: 'name' | 'shot') => (travelling.value === id ? { viewTransitionName: `project-${part}` } : {})

export function setHead(path: string) {
  const meta = pageMeta(path.replace(/\/+$/, '') || '/', lang.value, site.value)
  document.title = meta.title
  document.querySelector('meta[name=description]')?.setAttribute('content', meta.description)
  return meta
}

let done: (() => void) | undefined

router.beforeResolve(async (to, from) => {
  if (!from.matched.length || to.path === from.path || calm.matches || !document.startViewTransition) return
  travelling.value = String(to.params.slug ?? from.params.slug ?? '')
  await nextTick()
  await new Promise<void>((resolve) => {
    const t = document.startViewTransition(() => new Promise<void>((r) => { done = r; resolve() }))
    t.ready.catch(() => {})
    t.finished.catch(() => {}).finally(() => { travelling.value = '' })
  })
})

router.afterEach((to, from, failure) => {
  if (failure) { done?.(); return }
  const meta = setHead(to.path)
  if (to.path !== from.path) paint(...meta.colors)
  // Le navigateur prend sa photo une fois la nouvelle page en place et le défilement remis en haut
  setTimeout(() => { done?.(); done = undefined }, 30)
})
