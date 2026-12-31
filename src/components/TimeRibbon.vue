<script setup lang="ts">
import { computed } from 'vue'
import type { Entry } from '../shared/content'
import { L, tx } from '../lib/i18n'
import { site } from '../lib/site'

/** Le parcours à l'échelle : une barre par période, un point par hackathon. Le détail est dans la liste en dessous. */
const at = (ym: string) => { const [y, m] = ym.split('-').map(Number); return y * 12 + m - 1 }
const today = new Date()
const now = today.getFullYear() * 12 + today.getMonth() + today.getDate() / 31

const view = computed(() => {
  const all = site.value.journey
  const from = Math.floor(Math.min(...all.map((e) => at(e.start))) / 12) * 12
  const to = Math.ceil((Math.max(now, ...all.map((e) => at(e.end || e.start))) + 1) / 12) * 12
  const pct = (m: number) => (m - from) / (to - from) * 100
  const lanes: number[] = []
  const bars = [...all].filter((e) => e.end).sort((a, b) => at(a.start) - at(b.start)).map((e: Entry) => {
    let lane = lanes.findIndex((end) => end < at(e.start))
    if (lane < 0) lane = lanes.push(0) - 1
    lanes[lane] = at(e.end)
    return { e, lane, left: pct(at(e.start)), width: pct(at(e.end) + 1) - pct(at(e.start)) }
  })
  const points = all.filter((e) => !e.end).map((e) => ({ e, left: pct(at(e.start) + .5) }))
  const years = Array.from({ length: (to - from) / 12 }, (_, i) => ({ y: from / 12 + i, left: pct(from + i * 12) }))
  return { bars, points, years, lanes: lanes.length, now: pct(now) }
})
</script>

<template>
  <div class="ribbon" aria-hidden="true" :style="{ '--lanes': view.lanes }">
    <span v-for="y in view.years" :key="y.y" class="year" :style="{ left: `${y.left}%` }">{{ y.y }}</span>
    <div v-for="b in view.bars" :key="b.e.id" class="bar" :class="[b.e.kind, { short: b.width < 9 }]" :style="{ left: `${b.left}%`, width: `${b.width}%`, top: `${b.lane * 58 + 50}px` }"><span>{{ tx(b.e.place).split(',')[0] }}</span></div>
    <i v-for="p in view.points" :key="p.e.id" :style="{ left: `${p.left}%` }"></i>
    <div class="now" :style="{ left: `${view.now}%` }"><span>{{ L("Aujourd'hui", 'Today') }}</span></div>
  </div>
</template>

<style scoped>
.ribbon { position: relative; height: calc(var(--lanes) * 58px + 106px); border-bottom: 2px solid }
.year { position: absolute; top: 0; bottom: 0; padding-left: 10px; border-left: 1px solid var(--line); font-weight: 600 }
.bar { position: absolute; height: 48px; display: flex; align-items: center; padding: 0 12px; border-radius: 8px; background: var(--i); color: var(--c); font-weight: 600; font-size: 16px; white-space: nowrap; animation: grow .9s var(--ease) backwards; transform-origin: 0 }
.bar.work { background: #ff5a4e; color: #130504 }
.bar.short span { position: absolute; left: calc(100% + 10px); color: var(--i) }
@keyframes grow { from { clip-path: inset(0 100% 0 0) } to { clip-path: inset(0 -200px 0 0) } }
i { position: absolute; bottom: 14px; width: 18px; height: 18px; margin-left: -9px; rotate: 45deg; border-radius: 3px; background: #6c3df0; box-shadow: 0 0 0 2px var(--c) }
.now { position: absolute; top: 34px; bottom: 0; border-left: 3px solid #ff5a4e }
.now span { position: absolute; bottom: 8px; left: 10px; font-weight: 600; white-space: nowrap }
@media (max-width: 860px) { .ribbon { display: none } }
</style>
