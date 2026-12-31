<script setup lang="ts">
import type { Entry } from '../../shared/content'
import TextPair from './TextPair.vue'
const e = defineModel<Entry>({ required: true })
</script>

<template>
  <div class="form">
    <div class="checks"><label><input v-model="e.visible" type="checkbox"> Visible sur le site</label></div>
    <div class="two">
      <div><label for="e-kind">Type</label><select id="e-kind" v-model="e.kind"><option value="work">Expérience</option><option value="education">Formation</option><option value="hackathon">Hackathon</option></select></div>
      <div></div>
      <div><label for="e-start">Début</label><input id="e-start" v-model="e.start" type="month"></div>
      <div><label for="e-end">Fin<small>Vide pour un événement d'un jour ou deux.</small></label><input id="e-end" v-model="e.end" type="month"></div>
    </div>
    <TextPair v-model="e.title" label="Titre" :max="120" />
    <TextPair v-model="e.place" label="Lieu ou organisateur" :max="120" />
    <TextPair v-model="e.detail" label="Détail" :rows="3" :max="600" />
    <TextPair v-model="e.award" label="Récompense" hint="Facultatif" :max="60" />
  </div>
</template>
