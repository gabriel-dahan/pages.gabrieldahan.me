<script setup lang="ts">
import { computed } from 'vue'
export type CakeKind = 'pistachio' | 'strawberry' | 'chocolate'
const props = defineProps<{ kind: CakeKind; message?: string; size?: number }>()
const COLORS = {
  pistachio: ['#CFE0A6', '#FFF6DC', '#6E9F58', '#E4574C'],
  strawberry: ['#F8C6BF', '#FFF6DC', '#E4574C', '#FFC83D'],
  chocolate: ['#9A6848', '#FFE9C7', '#4A2B1D', '#E4574C'],
} as const
const c = computed(() => COLORS[props.kind])
const drip = 'M70 140' + [186, 212, 184, 218, 190].map((y, i) => `V${y}a15 15 0 0 0 30 0${i < 4 ? 'V172a13.75 13.75 0 0 1 27.5 0' : ''}`).join('') + 'V140Z'
const cherries = [[120, 128], [280, 128], [162, 138], [240, 138], [200, 142]]
const words = computed(() => props.message?.trim() ?? '')
</script>

<template>
  <svg :viewBox="message === undefined ? '10 76 380 304' : '10 -30 380 410'" aria-hidden="true">
    <path fill="#0a3a30" opacity=".12" d="M100 372a100 10 0 0 0 200 0a100 10 0 0 0-200 0" />
    <path fill="#ffc83d" d="M182 300h36l8 52q44 4 44 18h-140q0-14 44-18Z" /><ellipse cx="200" cy="300" rx="178" ry="26" fill="#ffc83d" /><ellipse cx="200" cy="294" rx="178" ry="25" fill="#ffe08a" />
    <g class="body" :style="{ transform: `scaleX(${size ?? 1})` }">
      <path :fill="c[0]" d="M70 140V280A130 24 0 0 0 330 280V140Z" /><path :fill="c[1]" d="M70 232A130 24 0 0 0 330 232V252A130 24 0 0 1 70 252Z" />
      <path fill="#0a3a30" opacity=".08" d="M282 150V298Q330 292 330 280V140Z" /><path :fill="c[2]" :d="drip" />
      <ellipse cx="200" cy="140" rx="130" ry="25" :fill="c[2]" /><ellipse cx="200" cy="137" rx="112" ry="18" fill="#fff" opacity=".16" />
    </g>
    <g v-if="words" class="flag"><path d="M130 130V40M270 130V40" stroke="#fff6dc" stroke-width="7" stroke-linecap="round" /><rect x="32" y="4" width="336" height="58" rx="12" fill="#fff" stroke="#0b5b49" stroke-width="4" /><text x="200" y="42" text-anchor="middle" font-family="Gabarito" font-weight="800" :font-size="Math.min(30, 560 / words.length)" fill="#0b5b49">{{ words }}</text></g>
    <g v-for="[x, y] in cherries" :key="x"><path :d="`M${x} ${y - 14}q4 -26 20 -34`" fill="none" stroke="#4E9A5E" stroke-width="6" stroke-linecap="round" /><circle :cx="x" :cy="y" r="19" :fill="c[3]" /><circle :cx="x - 6" :cy="y - 7" r="5" fill="#fff" opacity=".7" /></g>
  </svg>
</template>

<style scoped>
svg { display: block; width: 100%; height: auto; overflow: visible }
.body { transform-origin: 200px 0; transition: transform .5s cubic-bezier(.3, 1.6, .5, 1) }
.body path, .body ellipse, circle { transition: fill .35s }
.flag { animation: plant .5s cubic-bezier(.3, 1.6, .5, 1) }
@keyframes plant { from { transform: translateY(-40px); opacity: 0 } }
</style>
