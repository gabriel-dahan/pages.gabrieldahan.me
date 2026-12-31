<script setup lang="ts">
import { ref, useId } from 'vue'
defineProps<{ label: string; tall?: boolean }>()
const src = defineModel<string>({ required: true })
const id = useId()
const busy = ref(false)
const error = ref('')

async function send(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  busy.value = true
  error.value = ''
  try {
    const body = new FormData()
    body.append('image', file)
    const r = await fetch('/api/admin/images', { method: 'POST', body })
    const d = await r.json()
    if (!r.ok) throw new Error(d.error)
    src.value = d.src
  } catch (err) { error.value = (err as Error).message || "L'image n'est pas arrivée. Réessaie." }
  busy.value = false
  input.value = ''
}
</script>

<template>
  <div class="image">
    <span class="lab">{{ label }}</span>
    <div class="box" :class="{ tall }"><img v-if="src" :src="src" alt=""><span v-else>Aucune image</span></div>
    <div class="acts">
      <label class="pick" :for="id">{{ busy ? 'Envoi en cours' : src ? 'Remplacer' : 'Choisir une image' }}</label>
      <input :id="id" class="sr" type="file" accept="image/jpeg,image/png,image/webp" :disabled="busy" @change="send">
      <button v-if="src" type="button" class="text" @click="src = ''">Retirer</button>
    </div>
    <p v-if="error" class="bad" role="alert">{{ error }}</p>
  </div>
</template>

<style scoped>
.image { display: grid; gap: 8px; align-content: start }
.box { display: grid; place-items: center; aspect-ratio: 16 / 10; border-radius: 8px; overflow: hidden; background: #eef0f4; font-size: 15px }
.box.tall { aspect-ratio: 9 / 14; max-width: 170px }
img { width: 100%; height: 100%; object-fit: cover; object-position: 0 0 }
.acts { display: flex; flex-wrap: wrap; gap: 4px 16px }
.pick { min-height: 44px; display: inline-flex; align-items: center; font-weight: 600; text-decoration: underline; text-underline-offset: 4px; cursor: pointer }
.image:focus-within .pick { outline: 3px solid currentColor; outline-offset: 2px; border-radius: 4px }
</style>
