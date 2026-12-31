import { onBeforeUnmount, onMounted, type Ref } from 'vue'
import { paint } from './theme'

/** La partie qui occupe le milieu de l'écran donne sa couleur à toute la page. */
export function useZones(page: Ref<HTMLElement | undefined>, colours: (zone: string) => readonly [string, string]) {
  function refresh() {
    const zones = page.value ? ([...page.value.querySelectorAll('[data-zone]')] as HTMLElement[]) : []
    if (!zones.length) return
    // Tout en bas, la dernière partie l'emporte même si elle est courte
    const bottom = scrollY > 40 && innerHeight + scrollY >= document.documentElement.scrollHeight - 4
    const i = bottom ? zones.length - 1 : Math.max(0, zones.findLastIndex((z) => z.getBoundingClientRect().top < innerHeight * .56))
    paint(...colours(zones[i].dataset.zone!))
  }
  // Une image qui finit de charger peut déplacer la page sans qu'on défile
  const size = new ResizeObserver(refresh)
  onMounted(() => { addEventListener('scroll', refresh, { passive: true }); if (page.value) size.observe(page.value); refresh() })
  onBeforeUnmount(() => { removeEventListener('scroll', refresh); size.disconnect() })
  return refresh
}
