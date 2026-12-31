<script setup lang="ts">
import { ref } from 'vue'
import { MAIL } from '../shared/content'
import { L } from '../lib/i18n'

const state = ref<'' | 'ok' | 'ko'>('')
async function copy() {
  try { await navigator.clipboard.writeText(MAIL); state.value = 'ok' } catch { state.value = 'ko' }
  setTimeout(() => { state.value = '' }, 2200)
}
</script>

<template>
  <span class="mail"><a :href="`mailto:${MAIL}`">{{ MAIL }}</a>
    <button type="button" :aria-label="L('Copier l’adresse e-mail', 'Copy the email address')" @click="copy">{{ state === 'ok' ? L('Copiée', 'Copied') : state === 'ko' ? L('À copier à la main', 'Copy it by hand') : L('Copier', 'Copy') }}</button>
    <span class="sr" role="status">{{ state === 'ok' ? L('Adresse copiée', 'Address copied') : '' }}</span>
  </span>
</template>

<style scoped>
.mail { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 4px 14px }
a { font-weight: 600; min-height: 44px; display: inline-flex; align-items: center; text-decoration-thickness: 2px }
button { min-height: 44px; min-width: 5.5em; text-align: left; font-size: 15px; font-weight: 500 }
button:hover { text-decoration: underline }
</style>
