<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { L, lang, number } from '../lib/i18n'

interface Weather { temperature: number; code: number; wind: number }
interface Markets { change: number; points: number[] }
const root = ref<HTMLElement>()
const weather = ref<Weather | 'down' | null>(null)
const markets = ref<Markets | 'down' | null>(null)

async function get<T>(name: string): Promise<T> {
  const r = await fetch(`/api/toys/${name}`)
  if (!r.ok) throw new Error(name)
  return r.json()
}

/* Rennes */
const clock = ref(new Date())
const time = computed(() => clock.value.toLocaleTimeString(lang.value === 'fr' ? 'fr-FR' : 'en-GB', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit' }))
function sky(code: number): string {
  if (code === 0) return L('ciel clair', 'clear sky')
  if (code < 3) return L('éclaircies', 'partly cloudy')
  if (code === 3) return L('couvert', 'overcast')
  if (code < 50) return L('brouillard', 'fog')
  if (code < 60) return L('bruine', 'drizzle')
  if (code < 70) return L('pluie', 'rain')
  if (code < 80) return L('neige', 'snow')
  if (code < 85) return L('averses', 'showers')
  if (code < 95) return L('averses de neige', 'snow showers')
  return L('orage', 'thunderstorm')
}

/* Bourse */
const line = computed(() => {
  if (!markets.value || markets.value === 'down') return ''
  const a = markets.value.points
  const lo = Math.min(...a), hi = Math.max(...a)
  return a.map((v, i) => `${(i / (a.length - 1) * 300).toFixed(1)},${(4 + (hi - v) / (hi - lo || 1) * 52).toFixed(1)}`).join(' ')
})

/* Le chat */
const kind = ref<'cat' | 'joke'>('cat')
const words = ref('')
const state = ref<'wait' | 'ok' | 'down'>('wait')
let turn = 0
async function tell(k = kind.value) {
  const mine = ++turn
  kind.value = k
  state.value = 'wait'
  try {
    const d = await get<{ text: string }>(k)
    if (mine === turn) { words.value = d.text; state.value = 'ok' }
  } catch { if (mine === turn) state.value = 'down' }
}

let near: IntersectionObserver | undefined
let timer = 0
onMounted(() => {
  near = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return
    near?.disconnect()
    get<Weather>('weather').then((w) => { weather.value = w }).catch(() => { weather.value = 'down' })
    get<Markets>('markets').then((m) => { markets.value = m }).catch(() => { markets.value = 'down' })
    tell()
  }, { rootMargin: '500px' })
  near.observe(root.value!)
  timer = window.setInterval(() => { clock.value = new Date() }, 20_000)
})
onBeforeUnmount(() => { near?.disconnect(); clearInterval(timer) })
</script>

<template>
  <section ref="root" class="wrap" aria-labelledby="live">
    <h2 id="live" class="mid">{{ L('En direct', 'Live') }}</h2>
    <div class="cols">
      <div>
        <h3>{{ L(`Rennes, ${time}`, `Rennes, ${time}`) }}</h3>
        <p v-if="weather === 'down'">{{ L('La météo ne répond pas.', 'The weather feed is not responding.') }}</p>
        <template v-else>
          <p class="figure">{{ weather ? `${number(weather.temperature)}\u00a0°C` : '\u00a0' }}</p>
          <p v-if="weather">{{ sky(weather.code) }}, {{ L('vent à', 'wind at') }} {{ number(weather.wind) }}&nbsp;km/h</p>
        </template>
      </div>
      <div>
        <h3>{{ L('MSCI World, trois mois', 'MSCI World, three months') }}</h3>
        <p v-if="markets === 'down'">{{ L('La bourse ne répond pas.', 'The market feed is not responding.') }}</p>
        <template v-else>
          <p class="figure">{{ markets ? `${markets.change > 0 ? '+' : '−'}${number(Math.abs(markets.change), 1)}${L(' %', '%')}` : '\u00a0' }}</p>
          <svg v-if="markets" class="line" viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true"><polyline :points="line" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke" /></svg>
        </template>
      </div>
      <div class="cat">
        <svg class="pet" viewBox="0 0 220 204" aria-hidden="true" :class="{ busy: state === 'wait' }">
          <path class="tail" d="M150 190c52 6 62-34 44-70" fill="none" stroke="currentColor" stroke-width="17" stroke-linecap="round" />
          <path d="M62 60 54 12Q53 6 58 10L86 32Q105 26 124 32L152 10Q157 6 156 12L148 60Q156 80 146 98Q176 134 168 184Q166 204 146 204H64Q44 204 42 184Q34 134 64 98Q54 80 62 60Z" fill="currentColor" />
          <g class="eyes" fill="#ffc94a"><ellipse cx="87" cy="66" rx="8" ry="9" /><ellipse cx="123" cy="66" rx="8" ry="9" /></g>
          <path d="M100 82h10l-5 6z" fill="#ff8fb8" />
        </svg>
        <div class="tabs" role="group" :aria-label="L('Ce que raconte le chat', 'What the cat says')">
          <button type="button" :aria-pressed="kind === 'cat'" @click="tell('cat')">{{ L('Anecdote', 'Cat fact') }}</button>
          <button type="button" :aria-pressed="kind === 'joke'" @click="tell('joke')">{{ L('Blague', 'Joke') }}</button>
        </div>
        <p class="says" aria-live="polite" :lang="state === 'down' ? undefined : 'en'" :class="{ wait: state === 'wait' }">{{ state === 'down' ? L('Le chat ne répond pas. Réessayez dans un instant.', 'The cat is not answering. Try again in a moment.') : words }}</p>
        <button type="button" class="quiet" @click="tell()">{{ L('Encore', 'Another one') }}</button>
      </div>
    </div>
  </section>
</template>

<style scoped>
section { padding-block: clamp(80px, 9vw, 140px) clamp(60px, 7vw, 110px) }
.cols { display: grid; grid-template-columns: 1fr 1fr 1.25fr; gap: 50px 4vw; margin-top: clamp(50px, 6vw, 90px) }
.cols > div { position: relative; border-top: 2px solid; padding-top: 14px }
h3 { font-size: 17px; font-weight: 600; letter-spacing: 0; line-height: 44px }
.figure { font-size: clamp(56px, 6.4vw, 108px); font-weight: 700; letter-spacing: -.05em; line-height: 1; margin: 6px 0 12px; white-space: nowrap }
.line { display: block; width: 100%; height: 60px; overflow: visible }
.pet { position: absolute; right: 0; bottom: 100%; width: clamp(110px, 10vw, 160px); overflow: visible }
.tail { transform-origin: 150px 190px; animation: tail 4.5s ease-in-out infinite }
@keyframes tail { 50% { transform: rotate(16deg) } }
.busy .tail { animation-duration: 1.2s }
.eyes { transform-origin: 105px 66px; animation: eyes 5.5s infinite }
@keyframes eyes { 0%, 94%, 100% { transform: none } 97% { transform: scaleY(.08) } }
.tabs { display: flex; gap: 24px }
.tabs button { min-height: 44px; font-weight: 500 }
.tabs button[aria-pressed=true] { font-weight: 700; text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: 7px }
.says { margin: 12px 0 8px; min-height: 5.2em; font-size: clamp(20px, 1.7vw, 27px); line-height: 1.3; font-weight: 500; letter-spacing: -.015em; white-space: pre-line; transition: opacity .25s }
.wait { opacity: .45 }
@media (max-width: 860px) { .cols { grid-template-columns: 1fr } .cat { margin-top: 90px } .says { min-height: 6.5em } }
</style>
