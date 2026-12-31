<script setup lang="ts">
import { onMounted } from 'vue'
import { PAGE_COLORS } from '../shared/meta'
import { L } from '../lib/i18n'
import { paint } from '../lib/theme'
onMounted(() => paint(...PAGE_COLORS.lost))
</script>

<template>
  <div class="wrap">
    <h1 class="big">{{ L("Cette page n'existe pas.", 'This page does not exist.') }}</h1>
    <p class="lead">{{ L('Le lien est peut-être ancien, ou l’adresse mal recopiée.', 'The link may be old, or the address mistyped.') }}</p>
    <div class="row"><RouterLink class="btn" to="/">{{ L("Aller à l'accueil", 'Go to the home page') }}</RouterLink><RouterLink class="btn line" to="/projects">{{ L('Voir les projets', 'See the projects') }}</RouterLink></div>
  </div>
</template>

<style scoped>
.wrap { padding-block: clamp(30px, 10vh, 120px) 120px; display: grid; gap: 28px }
h1 { max-width: 8em }
</style>
