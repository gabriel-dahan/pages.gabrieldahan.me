<script setup lang="ts">
import type { Project } from '../shared/content'
import { tx } from '../lib/i18n'
import { travel } from '../router'

defineProps<{ projects: Project[] }>()
// Au survol ou au clavier, la page prend la couleur du projet ; en sortant, elle reprend la sienne
const emit = defineEmits<{ look: [project: Project | null] }>()
</script>

<template>
  <ul @pointerleave="emit('look', null)" @focusout="emit('look', null)">
    <li v-for="p in projects" :key="p.id">
      <RouterLink :to="`/projects/${p.id}`" @pointerenter="(e: PointerEvent) => e.pointerType === 'mouse' && emit('look', p)" @focus="emit('look', p)">
        <b><i aria-hidden="true" :style="{ background: p.color }"></i><span :style="travel(p.id, 'name')">{{ tx(p.name) }}</span></b>
        <span class="tag">{{ tx(p.tagline) }}</span>
        <small>{{ p.tech.slice(0, 4).join(', ') }}</small>
      </RouterLink>
    </li>
  </ul>
</template>

<style scoped>
ul { border-top: 2px solid }
li { border-bottom: 1px solid var(--line) }
a { display: grid; grid-template-columns: 1.15fr 1.25fr .9fr; gap: 4px 28px; align-items: baseline; padding: 17px 0; text-decoration: none }
b { display: flex; align-items: baseline; font-size: clamp(21px, 1.8vw, 27px); font-weight: 600; letter-spacing: -.02em; line-height: 1.2 }
b span { transition: transform .4s var(--ease) }
i { flex: none; width: .62em; height: .62em; margin-right: .5em; border-radius: 3px; box-shadow: 0 0 0 1.5px var(--i); transition: transform .4s var(--ease) }
small { font-size: 15px }
@media (hover: hover) { a:hover b span { transform: translateX(8px) } a:hover i { transform: rotate(45deg) } }
@media (max-width: 860px) { a { grid-template-columns: 1fr; padding: 15px 0 } .tag { padding-left: 24px } small { display: none } }
</style>
