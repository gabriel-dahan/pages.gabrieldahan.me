<script setup lang="ts">
import { computed } from 'vue'
import type { Project, ProjectKind } from '../shared/content'
import ProjectRows from '../components/ProjectRows.vue'
import { L } from '../lib/i18n'
import { featured, site } from '../lib/site'
import { paint } from '../lib/theme'

const groups = computed(() => ([
  ['personal', L('Projets personnels', 'Personal projects')], ['hackathon', 'Hackathons'], ['school', L("Projets d'école", 'School projects')],
] as [ProjectKind, string][]).map(([kind, name]) => ({ kind, name, list: site.value.projects.filter((p) => p.kind === kind) })).filter((g) => g.list.length))

function look(p: Project | null) {
  const shown = p ?? featured.value[0]
  paint(shown.color, shown.ink)
}
</script>

<template>
  <div class="wrap page">
    <h1 class="big">{{ L('Projets', 'Projects') }}</h1>
    <section v-for="g in groups" :key="g.kind" :aria-labelledby="`g-${g.kind}`">
      <h2 :id="`g-${g.kind}`">{{ g.name }}</h2>
      <ProjectRows :projects="g.list" @look="look" />
    </section>
  </div>
</template>

<style scoped>
.page { padding-block: clamp(20px, 5vh, 60px) 100px }
section { margin-top: clamp(50px, 6vw, 90px) }
h2 { font-size: clamp(24px, 2.2vw, 34px); margin-bottom: 20px }
</style>
