<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { L, tx } from '../lib/i18n'
import { featured } from '../lib/site'
import { travel, travelling } from '../router'

const emit = defineEmits<{ change: [index: number] }>()
const root = ref<HTMLElement>()
const big = matchMedia('(min-width: 861px)')
const wide = ref(big.matches)
const resize = () => { wide.value = big.matches; onScroll() }
const now = ref(Math.max(0, featured.value.findIndex((p) => p.id === travelling.value)))
const before = ref(-1)
const current = computed(() => featured.value[now.value])

function go(i: number) {
  if (i === now.value) return
  before.value = now.value
  now.value = i
  emit('change', i)
}

/* Sur grand écran la scène reste en place et le défilement choisit le projet.
   Sur téléphone chaque projet a son propre panneau, et c'est le panneau au centre qui compte. */
let step = -1
function onScroll() {
  const el = root.value
  if (!el) return
  const n = featured.value.length
  let i: number
  if (wide.value) {
    const room = el.offsetHeight - innerHeight
    i = room > 0 ? Math.min(n - 1, Math.max(0, Math.floor((-el.getBoundingClientRect().top / room) * n))) : 0
  } else {
    const panels = [...el.querySelectorAll('.panel')]
    i = Math.max(0, panels.findLastIndex((p) => p.getBoundingClientRect().top < innerHeight * .5))
  }
  if (i !== step) { step = i; go(i) }
}

onMounted(() => {
  addEventListener('scroll', onScroll, { passive: true })
  addEventListener('resize', resize)
  step = now.value
})
onBeforeUnmount(() => {
  removeEventListener('scroll', onScroll)
  removeEventListener('resize', resize)
})
</script>

<template>
  <section ref="root" class="stage" :style="{ '--n': featured.length }" :aria-label="L('Projets principaux', 'Main projects')">
    <!-- Grand écran -->
    <div v-if="wide" class="pinned">
      <div class="left">
        <h2 class="title">{{ L('Mes principaux projets', 'My main projects') }}</h2>
        <ul class="names">
          <li v-for="(p, i) in featured" :key="p.id">
            <RouterLink :to="`/projects/${p.id}`" :class="{ on: i === now }" @pointerenter="(e: PointerEvent) => e.pointerType === 'mouse' && go(i)" @focus="go(i)"><span :style="travel(p.id, 'name')">{{ tx(p.name) }}</span></RouterLink>
          </li>
        </ul>
      </div>
      <div class="right">
        <div class="scene" aria-hidden="true">
          <div class="screen">
            <img v-for="(p, i) in featured" :key="p.id" :src="p.desktop" alt="" width="1800" height="1125" :fetchpriority="i ? 'low' : 'high'" :class="{ on: i === now, was: i === before }" :style="i === now ? travel(p.id, 'shot') : {}">
          </div>
          <div class="phone">
            <template v-for="(p, i) in featured" :key="p.id"><img v-if="p.mobile" :src="p.mobile" alt="" width="720" height="1559" fetchpriority="low" :class="{ on: i === now, was: i === before }"></template>
          </div>
        </div>
        <div class="card">
          <div :key="current.id" class="about"><p>{{ tx(current.summary) }}</p><small>{{ current.tech.join(', ') }}</small></div>
          <RouterLink class="btn" :to="`/projects/${current.id}`">{{ L('Voir le projet', 'View project') }}</RouterLink>
        </div>
      </div>
    </div>

    <!-- Téléphone -->
    <div v-else class="stack">
      <article v-for="(p, i) in featured" :key="p.id" class="panel" :class="{ on: i === now }">
        <h2 v-if="!i" class="title">{{ L('Mes principaux projets', 'My main projects') }}</h2>
        <RouterLink :to="`/projects/${p.id}`">
          <h3>{{ tx(p.name) }}</h3>
          <div class="duo"><img class="d" :src="p.desktop" :alt="tx(p.tagline)" width="1800" height="1125" :loading="i ? 'lazy' : 'eager'"><img v-if="p.mobile" class="m" :src="p.mobile" alt="" width="720" height="1559" loading="lazy"></div>
        </RouterLink>
        <p>{{ tx(p.summary) }}</p>
        <RouterLink class="btn" :to="`/projects/${p.id}`">{{ L('Voir le projet', 'View project') }}<span class="sr"> {{ tx(p.name) }}</span></RouterLink>
      </article>
    </div>
  </section>
</template>

<style scoped>
.stage { height: calc(100svh + (var(--n) - 1) * 46svh) }
.pinned { position: sticky; top: 0; height: 100svh; min-height: 600px; display: grid; grid-template-columns: minmax(0, .82fr) minmax(0, 1fr); gap: 4vw; padding: 100px 0 34px var(--edge) }
.left { display: flex; flex-direction: column; justify-content: space-between; gap: 28px }
.title { font-size: clamp(21px, 1.75vw, 28px); line-height: 1.28; font-weight: 500; letter-spacing: -.02em }
.names a { display: block; width: max-content; max-width: 100%; font-weight: 700; font-size: clamp(48px, min(8.3vw, 16vh), 160px); line-height: .97; letter-spacing: -.05em; text-decoration: none; opacity: .62; transition: opacity .3s, transform .5s var(--ease) }
.names a.on { opacity: 1; transform: translateX(.13em) }
.names span { display: inline-block }

.right { display: flex; flex-direction: column; gap: 24px }
.scene { position: relative; flex: 1 }
.screen { position: absolute; z-index: 0; inset: 0 0 26px 0; border-radius: 14px 0 0 14px; overflow: hidden; box-shadow: 0 22px 50px -22px #0008 }
.phone { position: absolute; z-index: 1; left: 0; bottom: 0; transform: translateX(-66%); height: min(66%, 400px); aspect-ratio: 720 / 1559; border-radius: 22px; overflow: hidden; border: 5px solid #0b0d12; background: #0b0d12; box-shadow: 0 20px 44px -14px #000a }
.scene img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 0 0; clip-path: inset(100% 0 0 0); scale: 1.08; transform-origin: 20% 0; transition: clip-path .7s cubic-bezier(.4, .8, .2, 1), scale 1.1s var(--ease) }
.scene img.was { clip-path: inset(0); z-index: 1; transition: none; scale: 1 }
.scene img.on { clip-path: inset(0); z-index: 2; scale: 1 }
.phone img { border-radius: 16px }
.phone img.on { transition-delay: .09s }

.card { display: grid; grid-template-columns: 1fr auto; gap: 30px; padding-right: var(--edge); min-height: 112px; align-items: start }
.about { animation: settle .5s var(--ease) }
@keyframes settle { from { opacity: 0; transform: translateY(10px) } }
.about p { max-width: 36em }
.about small { display: block; margin-top: 8px; font-size: 15px }

@media (max-width: 860px) {
  .stage { height: auto }
  .panel { padding: 0 var(--edge) 84px; display: grid; gap: 20px; justify-items: start }
  .title { padding: 84px 0 8px }
  .panel > a:first-of-type { display: block; width: 100%; text-decoration: none }
  h3 { font-size: min(21vw, 150px); letter-spacing: -.06em; line-height: .95; margin-left: -.04em }
  .duo { position: relative; margin: 18px calc(var(--edge) * -1) 0 0; padding-bottom: 44px }
  .d { width: 100%; height: auto; border-radius: 12px 0 0 12px; box-shadow: 0 18px 40px -20px #0008 }
  .m { position: absolute; right: 22px; bottom: 0; width: 25%; border: 3px solid #0b0d12; border-radius: 14px; height: 46vw; max-height: 330px; object-fit: cover; object-position: 0 0; box-shadow: 0 14px 30px -10px #000a; transform: translateY(-34px); transition: transform .8s var(--ease) }
  .on .m { transform: none }
}
</style>
