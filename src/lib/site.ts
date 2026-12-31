import { computed, shallowRef } from 'vue'
import type { Site } from '../shared/content'

export const site = shallowRef<Site>(null!)
export const preview = shallowRef(false)

/** Le serveur glisse le contenu dans la page ; en développement, on le demande à l'API. */
export async function loadSite() {
  const inline = document.getElementById('site-data')?.textContent
  const data = inline ? JSON.parse(inline) : await (await fetch('/api/site')).json()
  site.value = data.site
  preview.value = data.preview
}

export const featured = computed(() => site.value.projects.filter((p) => p.featured))
export const others = computed(() => site.value.projects.filter((p) => !p.featured))

const latest = (e: { end: string; start: string }) => e.end || e.start
/** Parcours du plus récent au plus ancien */
export const journey = computed(() => [...site.value.journey].sort((a, b) => latest(b).localeCompare(latest(a)) || b.start.localeCompare(a.start)))
