<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import type { Project } from '../shared/content'
import { L, tx } from '../lib/i18n'
import { travel } from '../router'

const props = defineProps<{ projects: Project[] }>()
// Au survol ou au clavier, la page prend la couleur du projet ; en sortant, elle reprend la sienne
const emit = defineEmits<{ look: [project: Project | null] }>()
const router = useRouter()

/** Les compétences, des plus utilisées aux plus rares */
const skills = computed(() => {
  const count = new Map<string, number>()
  for (const p of props.projects) for (const t of p.tech) count.set(t, (count.get(t) ?? 0) + 1)
  return [...count].sort((a, b) => b[1] - a[1]).map(([name, n]) => ({ name, n }))
})
/** Sur téléphone, seules les compétences partagées ont une colonne ; les autres s'écrivent à côté du nom */
const shared = computed(() => skills.value.filter((s) => s.n > 1).length)
const alone = (p: Project) => skills.value.filter((s) => s.n === 1 && p.tech.includes(s.name)).map((s) => s.name).join(', ')
const row = ref<Project | null>(null)
const column = ref('')
const kept = ref('')

const caption = computed(() => {
  if (row.value) return tx(row.value.tagline)
  const s = skills.value.find((x) => x.name === kept.value)
  return s ? L(`${s.name} : ${s.n} projet${s.n > 1 ? 's' : ''}`, `${s.name}: ${s.n} project${s.n > 1 ? 's' : ''}`) : ''
})
function look(p: Project | null) { row.value = p; emit('look', p) }
function leave() { column.value = ''; look(null) }
function open(e: MouseEvent, p: Project) { if (!(e.target as HTMLElement).closest('a')) router.push(`/projects/${p.id}`) }
</script>

<template>
  <div>
    <div class="head">
      <h2 id="matrix" class="mid">{{ L('Tous les projets', 'All projects') }}</h2>
      <p role="status">{{ caption }}</p>
    </div>
    <table role="table" aria-labelledby="matrix" :style="{ '--n': shared }" @pointerleave="leave" @focusout="look(null)">
      <thead role="rowgroup">
        <tr role="row">
          <td role="cell"></td>
          <th v-for="s in skills" :key="s.name" :class="{ solo: s.n === 1 }" role="columnheader" scope="col" @pointerenter="column = s.name">
            <button type="button" :aria-pressed="kept === s.name" :class="{ lit: column === s.name }" @click="kept = kept === s.name ? '' : s.name">{{ s.name }}</button>
          </th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        <tr v-for="p in projects" :key="p.id" role="row" :class="{ off: kept && !p.tech.includes(kept) }" @pointerenter="(e) => e.pointerType === 'mouse' && look(p)" @click="open($event, p)">
          <th role="rowheader" scope="row"><RouterLink :to="`/projects/${p.id}`" @focus="look(p)"><span :style="p.featured ? undefined : travel(p.id, 'name')">{{ tx(p.name) }}</span></RouterLink><small v-if="alone(p)">{{ alone(p) }}</small></th>
          <td v-for="s in skills" :key="s.name" role="cell" :class="{ lit: column === s.name, solo: s.n === 1 }" @pointerenter="column = s.name">
            <template v-if="p.tech.includes(s.name)"><i aria-hidden="true" :style="{ background: p.color }"></i><span class="sr">{{ L('utilisé', 'used') }}</span></template>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 6px 40px; margin-bottom: 26px }
.head p { font-size: clamp(18px, 1.5vw, 22px); font-weight: 500; min-height: 1.5em }
table { width: 100%; border-collapse: collapse; table-layout: fixed }
thead td, tbody th { width: clamp(190px, 21vw, 330px) }
thead th { padding: 0; vertical-align: bottom; font-weight: 500 }
thead button { display: flex; align-items: center; width: 100%; height: 148px; padding: 12px 0; writing-mode: vertical-rl; rotate: 180deg; border-radius: 0 0 8px 8px; font-size: 16px; white-space: nowrap }
thead button.lit { font-weight: 700 }
thead button[aria-pressed=true] { background: var(--i); color: var(--c); font-weight: 600 }
tbody tr { border-top: 1px solid var(--line); cursor: pointer; transition: opacity .25s }
tbody tr:first-child { border-top: 2px solid }
tbody tr:last-child { border-bottom: 1px solid var(--line) }
tbody tr.off { opacity: .28 }
tbody th { padding: 0; text-align: left; font-weight: 600 }
a { display: flex; align-items: center; min-height: 48px; font-size: clamp(18px, 1.5vw, 22px); line-height: 1.15; letter-spacing: -.02em; text-decoration: none }
a span { transition: transform .4s var(--ease) }
small { display: none }
td { position: relative; padding: 0; height: 48px }
tbody td { transition: background .2s }
tbody td.lit { background: var(--veil) }
i { display: block; width: min(24px, 76%); aspect-ratio: 1; margin: auto; border-radius: 6px; box-shadow: 0 0 0 2px var(--i); transition: transform .45s cubic-bezier(.3, 1.5, .5, 1) }
@media (hover: hover) { tbody tr:hover a span { transform: translateX(8px) } tbody tr:hover i { transform: rotate(45deg) } }
/* Écran étroit : le nom passe au-dessus de sa ligne, et les cases prennent toute la largeur */
@media (max-width: 1000px) {
  table, thead, tbody { display: block }
  tr { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)) }
  thead td { display: none }
  thead { position: sticky; top: var(--header, 0px); z-index: 2; background: var(--c); transition: top .35s var(--ease) }
  thead th, tbody th { width: auto }
  thead button { height: 124px; padding: 8px 0; font-size: 14px; border-radius: 0 0 5px 5px }
  .solo { display: none }
  tbody th { grid-column: 1 / -1; display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; column-gap: 16px }
  small { display: block; font-size: 15px; font-weight: 400; padding-bottom: 6px }
  tbody tr { padding-bottom: 12px }
  a { min-height: 40px; padding-top: 6px; font-size: 18px }
  td { height: 24px }
  tbody td::before { content: ''; position: absolute; left: 50%; top: 50%; width: 3px; height: 3px; margin: -1.5px; border-radius: 50%; background: var(--line) }
  tbody td:has(i)::before { display: none }
  i { width: min(78%, 24px); height: auto; aspect-ratio: 1; margin-top: 0; position: relative; top: 50%; translate: 0 -50%; border-radius: 4px; box-shadow: 0 0 0 1.5px var(--i) }
}
</style>
