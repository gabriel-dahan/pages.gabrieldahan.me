<script setup lang="ts">
import { computed } from 'vue'
import { contrast, type Project } from '../../shared/content'
import TextPair from './TextPair.vue'
import ImageField from './ImageField.vue'

const p = defineModel<Project>({ required: true })
const ratio = computed(() => contrast(p.value.color, p.value.ink))
const tech = computed({ get: () => p.value.tech.join(', '), set: (v) => { p.value.tech = v.split(',').map((x) => x.trim()).filter(Boolean) } })
const bestInk = () => { p.value.ink = contrast(p.value.color, '#ffffff') > contrast(p.value.color, '#11151f') ? '#ffffff' : '#11151f' }
</script>

<template>
  <div class="form">
    <div class="checks">
      <label><input v-model="p.visible" type="checkbox"> Visible sur le site</label>
      <label><input v-model="p.featured" type="checkbox"> En vedette sur l'accueil</label>
    </div>
    <TextPair v-model="p.name" label="Nom" :max="80" />
    <TextPair v-model="p.tagline" label="Accroche" :max="120" />
    <TextPair v-model="p.summary" label="Résumé" :rows="4" :max="600" />

    <fieldset class="colours">
      <legend>Couleur de la page</legend>
      <label>Fond<input v-model="p.color" type="color"></label>
      <label>Texte<input v-model="p.ink" type="color"></label>
      <button type="button" class="text" @click="bestInk">Choisir le texte le plus lisible</button>
      <div class="try" :style="{ background: p.color, color: p.ink }"><b>{{ p.name.fr || 'Projet' }}</b><span>{{ ratio.toFixed(1).replace('.', ',') }} : 1</span></div>
      <p v-if="ratio < 4.5" class="bad">Texte difficile à lire sur ce fond. Vise au moins 4,5 : 1.</p>
    </fieldset>

    <div class="two">
      <div><label for="p-kind">Type</label><select id="p-kind" v-model="p.kind"><option value="personal">Projet personnel</option><option value="hackathon">Hackathon</option><option value="school">Projet d'école</option></select></div>
      <div><label for="p-period">Période</label><input id="p-period" v-model="p.period" maxlength="40" placeholder="2026"></div>
      <div><label for="p-url">Lien du site ou du PDF</label><input id="p-url" v-model.lazy="p.url" inputmode="url" placeholder="https://"></div>
      <div><label for="p-code">Lien du code</label><input id="p-code" v-model.lazy="p.code" inputmode="url" placeholder="https://github.com/"></div>
      <div><label for="p-tech">Technologies, séparées par des virgules</label><input id="p-tech" v-model.lazy="tech"></div>
      <div><label for="p-id">Adresse de la page<small>La changer casse les liens déjà partagés.</small></label><input id="p-id" v-model.lazy="p.id" spellcheck="false"></div>
    </div>
    <TextPair v-model="p.role" label="Mon rôle" :max="200" />

    <div class="two pics">
      <ImageField v-model="p.desktop" label="Capture sur ordinateur (16:10, 1800 px de large)" />
      <ImageField v-model="p.mobile" label="Capture sur téléphone (720 px de large)" tall />
    </div>

    <section>
      <h3>Paragraphes de la page</h3>
      <div v-for="(b, i) in p.blocks" :key="i" class="item">
        <TextPair v-model="b.title" label="Titre" :max="80" /><TextPair v-model="b.text" label="Texte" :rows="5" />
        <button type="button" class="text" @click="p.blocks.splice(i, 1)">Retirer ce paragraphe</button>
      </div>
      <button type="button" class="plain" @click="p.blocks.push({ title: { fr: '', en: '' }, text: { fr: '', en: '' } })">Ajouter un paragraphe</button>
    </section>
    <section>
      <h3>Autres images</h3>
      <div v-for="(g, i) in p.gallery" :key="i" class="item shot">
        <ImageField v-model="g.src" label="Image" /><TextPair v-model="g.alt" label="Description" hint="Lue aux personnes qui ne voient pas l'image" :rows="2" :max="240" />
        <button type="button" class="text" @click="p.gallery.splice(i, 1)">Retirer cette image</button>
      </div>
      <button type="button" class="plain" @click="p.gallery.push({ src: '', alt: { fr: '', en: '' } })">Ajouter une image</button>
    </section>
  </div>
</template>

<style scoped>
.colours { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 22px }
.colours legend { float: left; width: 100% }
.colours label { display: inline-flex; align-items: center; gap: 10px; margin: 0 }
.colours input { width: 56px; height: 44px; padding: 3px }
.try { display: flex; align-items: baseline; justify-content: space-between; gap: 20px; width: 100%; padding: 12px 18px; border-radius: 10px }
.try b { font-size: 32px; letter-spacing: -.03em; line-height: 1.2 }
.pics { align-items: start }
.shot { grid-template-columns: 220px 1fr }
@media (max-width: 700px) { .shot { grid-template-columns: 1fr } }
</style>
