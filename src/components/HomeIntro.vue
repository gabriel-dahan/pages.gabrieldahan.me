<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { L, tx } from '../lib/i18n'
import { intro } from '../lib/intro'
import { featured, site } from '../lib/site'
import { calm } from '../lib/theme'

const WORDS = ['Gabriel', 'Dahan']
const root = ref<HTMLElement>()
const still = calm.matches
const ready = ref(false)
const moves = ref(['', ''])

/** Chaque lettre a la couleur d'un projet et s'allume à son tour pendant le défilement. */
const letters = computed(() => {
  let n = 0
  return WORDS.map((w) => [...w].map((c) => { const i = n++; return { c, i, color: featured.value[i % featured.value.length]?.color ?? 'currentColor' } }))
})
const lit = (i: number) => intro.value > .03 + i * .022 && intro.value < .42

/* Le grand nom part de sa place dans la page et arrive exactement sur celui de l'en-tête. */
let from: { x: number; y: number; k: number }[] = []
let to: { x: number; y: number; k: number }[] = []
function measure() {
  const el = root.value!
  const header = document.querySelector<HTMLElement>('header.site')!.getBoundingClientRect()
  const targets = document.querySelectorAll('header.site .name span')
  const clones = el.querySelectorAll<HTMLElement>('.flying span')
  const place = (r: DOMRect, w: number, h: number, dy: number) => ({ x: r.left, y: r.top + dy + r.height / 2 - (h * r.width) / w / 2, k: r.width / w })
  const starts = el.querySelectorAll('h1 span')
  from = [...clones].map((c, i) => place(starts[i].getBoundingClientRect(), c.offsetWidth, c.offsetHeight, scrollY))
  to = [...clones].map((c, i) => place(targets[i].getBoundingClientRect(), c.offsetWidth, c.offsetHeight, -header.top))
}
function follow() {
  const el = root.value
  if (!el) return
  const p = Math.min(1, Math.max(0, scrollY / el.offsetHeight))
  intro.value = p
  if (still || !from.length) return
  const t = Math.min(1, p / .82)
  const e = t * t * (3 - 2 * t)
  const ramp = (x: number, start: number, end: number) => { const v = Math.min(1, Math.max(0, (x - start) / (end - start))); return v * v * (3 - 2 * v) }
  // La taille suit une courbe régulière à l'œil : on interpole son logarithme
  const k = from[0].k * (to[0].k / from[0].k) ** e
  const s = (from[0].k - k) / (from[0].k - to[0].k)
  const x = from[0].x + (to[0].x - from[0].x) * s
  const y = from[0].y + (to[0].y - from[0].y) * s - Math.min(0, scrollY)
  // « Dahan » se décale d'abord sur la droite, puis monte à côté de « Gabriel » : les deux mots ne se croisent pas
  const gap = (list: typeof from, axis: 'x' | 'y') => (list[1][axis] - list[0][axis]) / list[0].k
  const across = gap(from, 'x') + (gap(to, 'x') - gap(from, 'x')) * ramp(t, .3, .8)
  const below = gap(from, 'y') + (gap(to, 'y') - gap(from, 'y')) * ramp(t, .78, 1)
  moves.value = [`translate3d(${x}px, ${y}px, 0) scale(${k})`, `translate3d(${x + across * k}px, ${y + below * k}px, 0) scale(${k})`]
}
function resize() { if (!still) measure(); follow() }
function down() { document.getElementById('projets')?.scrollIntoView({ behavior: still ? 'auto' : 'smooth' }) }

onMounted(async () => {
  follow()
  addEventListener('scroll', follow, { passive: true })
  addEventListener('resize', resize)
  // Une police lente ne doit pas retenir le nom
  await Promise.race([document.fonts.load('700 20px Schibsted').catch(() => {}), new Promise((done) => setTimeout(done, 1200))])
  if (!root.value) return
  resize()
  ready.value = true
})
onBeforeUnmount(() => { removeEventListener('scroll', follow); removeEventListener('resize', resize); intro.value = 1 })
</script>

<template>
  <section ref="root" class="wrap intro" aria-labelledby="me">
    <h1 id="me" :class="{ ghost: !still }"><span v-for="w in WORDS" :key="w">{{ w }}</span></h1>
    <div v-if="!still" class="flying" :class="{ ready, landed: intro >= 1 }" aria-hidden="true">
      <span v-for="(word, w) in letters" :key="w" :style="{ transform: moves[w] }"><i v-for="l in word" :key="l.i" :style="{ '--k': l.i, '--own': l.color, '--next': letters[0][(l.i + 1) % 4].color, color: lit(l.i) ? l.color : undefined }">{{ l.c }}</i></span>
    </div>
    <div class="say" :style="still ? {} : { opacity: Math.max(0, 1 - intro / .24), pointerEvents: intro > .2 ? 'none' : undefined }">
      <div>
        <p class="what">{{ L('Je conçois et développe des sites, des apps et des outils de données.', 'I design and build websites, apps and data tools.') }}</p>
        <p>{{ L("Élève ingénieur à l'ENSAI et développeur web freelance, à Rennes.", 'Engineering student at ENSAI and freelance web developer in Rennes, France.') }}</p>
        <p v-if="tx(site.settings.seeking)">{{ tx(site.settings.seeking) }}</p>
      </div>
      <div class="paths">
        <RouterLink class="btn" to="/experience">{{ L('Vous recrutez', 'You are hiring') }}</RouterLink>
        <RouterLink class="btn" to="/freelance">{{ L('Tu as un commerce', 'You run a shop') }}</RouterLink>
        <button type="button" class="down" @click="down">{{ L('Mes projets', 'My projects') }}<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v13M4 10.5l6 6 6-6" /></svg></button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.intro { min-height: 100svh; margin-top: calc(var(--bar) * -1); padding-top: calc(var(--bar) + clamp(4px, 2vh, 24px)); padding-bottom: clamp(24px, 4.5vh, 44px); display: flex; flex-direction: column; justify-content: space-between; gap: 28px }
h1 { font-size: min(25.5vw, max(88px, (100svh - 310px) / 1.7), 460px); line-height: .84; letter-spacing: -.04em; margin-left: -.035em }
h1 span { display: block; width: max-content }
.ghost { opacity: 0 }
.flying { position: fixed; inset: 0 auto auto 0; z-index: 21; pointer-events: none; font-size: min(25.5vw, max(88px, (100svh - 310px) / 1.7), 460px); font-weight: 700; letter-spacing: -.04em; line-height: .84; visibility: hidden }
.flying.ready { visibility: visible }
.flying.landed { visibility: hidden }
.flying span { position: absolute; left: 0; top: 0; white-space: nowrap; transform-origin: 0 0; will-change: transform; clip-path: inset(-6% -6% -1% -6%) }
.flying i { display: inline-block; font-style: normal; transition: color .28s }
.ready i { animation: rise .62s calc(var(--k) * 32ms) cubic-bezier(.2, .8, .2, 1) backwards }
@keyframes rise {
  0% { transform: translateY(108%); color: var(--own) }
  55% { color: var(--next) }
  100% { transform: none }
}
.say { display: grid; grid-template-columns: 1fr auto; align-items: end; gap: 26px 5vw }
.what { font-size: clamp(22px, 2.3vw, 36px); line-height: 1.16; font-weight: 600; letter-spacing: -.025em; max-width: 19em; margin-bottom: 10px; text-wrap: balance }
.what ~ p { max-width: 36em }
.say:focus-within { opacity: 1 !important }
.paths { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 12px }
.down { display: inline-flex; align-items: center; gap: 8px; min-height: 50px; padding: 0 6px 0 10px; font-weight: 600 }
.down svg { width: 20px; fill: none; stroke: currentColor; stroke-width: 2.4; animation: nod 2.2s ease-in-out infinite }
@keyframes nod { 50% { transform: translateY(4px) } }
@media (max-width: 1000px) { .say { grid-template-columns: 1fr } }
@media (max-height: 500px) and (min-width: 700px) { .say { grid-template-columns: 1.3fr 1fr } }
@media (max-width: 480px) { .paths { gap: 8px } .paths .btn { padding-inline: 15px } }
</style>
