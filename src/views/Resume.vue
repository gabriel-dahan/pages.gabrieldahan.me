<script setup lang="ts">
import { ref } from 'vue'
import type { Lang } from '../shared/content'
import { L, lang } from '../lib/i18n'

const shown = ref<Lang>(lang.value)
const files: [Lang, string][] = [['fr', 'Français'], ['en', 'English']]
</script>

<template>
  <div class="wrap page">
    <h1 class="big">{{ L('CV', 'Resume') }}</h1>
    <div class="bar">
      <div class="pick" role="group" :aria-label="L('Langue du CV', 'Resume language')">
        <button v-for="[l, name] in files" :key="l" type="button" :lang="l" :aria-pressed="shown === l" @click="shown = l">{{ name }}</button>
      </div>
      <div class="row">
        <a class="btn" :href="`/files/resume_${shown}.pdf`" :download="`Gabriel_Dahan_CV_${shown}.pdf`">{{ L('Télécharger le PDF', 'Download the PDF') }}</a>
        <a class="btn line" :href="`/files/resume_${shown}.pdf`" target="_blank">{{ L('Ouvrir dans un onglet', 'Open in a tab') }}</a>
      </div>
    </div>
    <iframe :key="shown" :src="`/files/resume_${shown}.pdf#view=FitH&toolbar=0`" :title="L('Aperçu du CV', 'Resume preview')"></iframe>
    <RouterLink class="quiet" to="/experience">{{ L('Lire le parcours sur le site', 'Read my background on this site') }}</RouterLink>
  </div>
</template>

<style scoped>
.page { padding-block: clamp(20px, 5vh, 60px) 90px }
.bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 20px; margin: 34px 0 28px }
.pick { display: flex; box-shadow: inset 0 0 0 2px var(--i); border-radius: 10px; overflow: hidden }
.pick button { min-height: 50px; padding: 0 22px; font-weight: 600 }
.pick button[aria-pressed=true] { background: var(--i); color: var(--c) }
iframe { width: 100%; height: min(130vw, 1180px); border: 0; border-radius: 12px; background: #fff; margin-bottom: 20px }
@media (max-width: 860px) { iframe { display: none } }
</style>
