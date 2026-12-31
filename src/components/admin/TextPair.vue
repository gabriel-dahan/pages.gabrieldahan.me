<script setup lang="ts">
import { useId } from 'vue'
import type { Text } from '../../shared/content'
defineProps<{ label: string; hint?: string; rows?: number; max?: number }>()
const text = defineModel<Text>({ required: true })
const id = useId()
</script>

<template>
  <fieldset class="pair">
    <legend>{{ label }}<small v-if="hint">{{ hint }}</small></legend>
    <div v-for="l in (['fr', 'en'] as const)" :key="l">
      <label :for="id + l">{{ l === 'fr' ? 'Français' : 'Anglais' }}</label>
      <textarea v-if="rows" :id="id + l" v-model="text[l]" :rows="rows" :maxlength="max ?? 2000" :lang="l"></textarea>
      <input v-else :id="id + l" v-model="text[l]" :maxlength="max ?? 200" :lang="l">
    </div>
  </fieldset>
</template>

<style scoped>
.pair { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 16px }
.pair > div { display: grid; align-content: start }
.pair label { font-size: 14px; font-weight: 400; margin-bottom: 3px }
@media (max-width: 560px) { .pair { grid-template-columns: 1fr } }
</style>
