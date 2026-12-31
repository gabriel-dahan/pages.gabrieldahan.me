<script setup lang="ts">
import { LINKS } from '../shared/content'
import { L } from '../lib/i18n'
import { site } from '../lib/site'
import CopyMail from './CopyMail.vue'
</script>

<template>
  <footer class="wrap">
    <CopyMail class="mail" />
    <ul>
      <li v-if="site.settings.bookingUrl"><a :href="site.settings.bookingUrl" target="_blank" rel="noopener">{{ L('Prendre rendez-vous', 'Book a call') }}</a></li>
      <li><RouterLink to="/resume">{{ L('CV', 'Resume') }}</RouterLink></li>
      <li><a :href="LINKS.github" target="_blank" rel="noopener me">GitHub</a></li>
      <li><a :href="LINKS.linkedin" target="_blank" rel="noopener me">LinkedIn</a></li>
      <li><a :href="LINKS.instagram" target="_blank" rel="noopener me">Instagram</a></li>
    </ul>
  </footer>
</template>

<style scoped>
footer { position: relative; display: flex; flex-wrap: wrap; align-items: center; gap: 8px 32px; padding-block: 24px 30px; background: var(--c) }
.mail { margin-right: auto }
ul { display: flex; flex-wrap: wrap; gap: 0 26px }
li a { display: inline-flex; align-items: center; min-height: 44px; text-decoration: none }
li a:hover { text-decoration: underline; text-decoration-thickness: 2px }
</style>
