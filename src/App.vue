<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import SiteHeader from './components/SiteHeader.vue'
import SiteFooter from './components/SiteFooter.vue'
import { L, lang } from './lib/i18n'
import { preview } from './lib/site'
import { setHead } from './router'

const route = useRoute()
const main = ref<HTMLElement>()
watch(lang, () => setHead(route.path))
// Après un changement de page, le clavier et les lecteurs d'écran repartent du contenu
watch(() => route.path, async () => { await nextTick(); main.value?.focus({ preventScroll: true }) })
</script>

<template>
  <a class="skip" href="#contenu">{{ L('Aller au contenu', 'Skip to content') }}</a>
  <p v-if="preview" class="draft">{{ L('Aperçu du brouillon. Rien de tout ça n’est encore en ligne.', 'Draft preview. None of this is live yet.') }}</p>
  <SiteHeader v-if="!route.meta.bare" />
  <main id="contenu" ref="main" tabindex="-1">
    <RouterView v-slot="{ Component }"><component :is="Component" :key="route.path" /></RouterView>
  </main>
  <SiteFooter v-if="!route.meta.bare" />
</template>

<style scoped>
main:focus { outline: none }
.skip { position: fixed; z-index: 100; left: 12px; top: -80px; padding: 12px 18px; border-radius: 10px; background: var(--i); color: var(--c); font-weight: 600 }
.skip:focus { top: 12px }
.draft { position: fixed; z-index: 60; left: 50%; bottom: 14px; translate: -50% 0; width: max-content; max-width: calc(100% - 28px); padding: 10px 18px; border-radius: 10px; background: #11151f; color: #fff; font-size: 15px; font-weight: 500; box-shadow: 0 8px 28px #0005 }
</style>
