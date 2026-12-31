<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import NotFound from './NotFound.vue'
import { L, tx } from '../lib/i18n'
import { site } from '../lib/site'
import { travel } from '../router'
import { useZones } from '../lib/zones'

const slug = String(useRoute().params.slug)
const page = ref<HTMLElement>()
const project = computed(() => site.value.projects.find((p) => p.id === slug))
const next = computed(() => {
  const all = site.value.projects
  return all[(all.findIndex((p) => p.id === slug) + 1) % all.length]
})
const open = computed(() => {
  const url = project.value?.url
  if (!url) return ''
  return url.endsWith('.pdf') ? L('Lire le PDF', 'Read the PDF') : L('Visiter le site', 'Visit the website')
})
const kind = computed(() => ({ personal: L('Projet personnel', 'Personal project'), hackathon: 'Hackathon', school: L("Projet d'école", 'School project') })[project.value!.kind])

// En bas de page, la couleur devient celle du projet suivant
if (project.value) useZones(page, (zone) => { const p = zone === 'next' ? next.value : project.value!; return [p.color, p.ink] })
</script>

<template>
  <NotFound v-if="!project" />
  <article v-else ref="page">
    <div data-zone="this">
      <header class="wrap">
        <h1 class="big" :class="{ long: tx(project.name).length > 14 }"><span :style="travel(slug, 'name')">{{ tx(project.name) }}</span></h1>
        <div class="head">
          <p class="tagline">{{ tx(project.tagline) }}</p>
          <div>
            <p class="lead">{{ tx(project.summary) }}</p>
            <div v-if="open || project.code" class="row">
              <a v-if="open" class="btn" :href="project.url" target="_blank" rel="noopener">{{ open }}</a>
              <a v-if="project.code" class="btn line" :href="project.code" target="_blank" rel="noopener">{{ L('Voir le code', 'View the code') }}</a>
            </div>
          </div>
        </div>
      </header>

      <div v-if="project.desktop" class="shots">
        <img class="d" :src="project.desktop" :alt="L(`Page d'accueil de ${project.name.fr} sur ordinateur`, `${project.name.en} home page on a computer`)" width="1800" height="1125" :style="travel(slug, 'shot')">
        <img v-if="project.mobile" class="m" :src="project.mobile" :alt="L(`${project.name.fr} sur téléphone`, `${project.name.en} on a phone`)" width="720" height="1559">
      </div>

      <dl class="wrap facts">
        <div><dt>{{ L('Cadre', 'Context') }}</dt><dd>{{ kind }}<template v-if="project.period">, {{ project.period }}</template></dd></div>
        <div v-if="tx(project.role)"><dt>{{ L('Mon rôle', 'My role') }}</dt><dd>{{ tx(project.role) }}</dd></div>
        <div v-if="project.tech.length"><dt>{{ L('Technologies', 'Technologies') }}</dt><dd>{{ project.tech.join(', ') }}</dd></div>
      </dl>

      <div v-if="project.blocks.length" class="wrap story">
        <section v-for="(b, i) in project.blocks" :key="i">
          <h2>{{ tx(b.title) }}</h2><p>{{ tx(b.text) }}</p>
        </section>
      </div>

      <div v-if="project.gallery.length" class="wrap gallery" :class="`n${Math.min(project.gallery.length, 3)}`">
        <img v-for="g in project.gallery" :key="g.src" :src="g.src" :alt="tx(g.alt)" width="1600" height="1000" loading="lazy">
      </div>
    </div>

    <RouterLink v-if="next.id !== slug" data-zone="next" class="wrap next" :to="`/projects/${next.id}`">
      <span>{{ L('Projet suivant', 'Next project') }}</span>
      <b class="big" :class="{ long: tx(next.name).length > 14 }"><span :style="travel(next.id, 'name')">{{ tx(next.name) }}</span></b>
      <span>{{ tx(next.tagline) }}</span>
    </RouterLink>
  </article>
</template>

<style scoped>
header { padding-top: clamp(16px, 4vh, 50px) }
.big { margin-left: -.04em }
.big span { display: inline-block }
h1.big:not(.long) { font-size: clamp(64px, 15vw, 270px) }
.long { font-size: clamp(42px, 7.6vw, 128px); max-width: 9em }
.head { display: grid; grid-template-columns: .82fr 1fr; gap: 24px 4vw; margin-top: clamp(20px, 3vw, 44px) }
.tagline { font-size: clamp(24px, 2.6vw, 42px); line-height: 1.12; font-weight: 600; letter-spacing: -.03em; max-width: 13em; text-wrap: balance }
.row { margin-top: 26px }
.shots { position: relative; margin-top: clamp(44px, 6vw, 90px); padding: 0 var(--edge) clamp(30px, 4vw, 60px) }
.d { width: 100%; height: auto; border-radius: 14px; box-shadow: 0 30px 60px -30px #0009 }
.m { position: absolute; right: calc(var(--edge) + 4vw); bottom: 0; width: 17%; height: auto; border: 6px solid #0b0d12; border-radius: 26px; box-shadow: 0 24px 50px -16px #000b }
.facts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px 4vw; margin-top: clamp(44px, 5vw, 80px) }
.facts div { border-top: 2px solid; padding-top: 14px }
dt { font-weight: 700 }
.story { display: grid; gap: clamp(34px, 4vw, 60px); margin-top: clamp(64px, 8vw, 130px) }
.story section { display: grid; grid-template-columns: .82fr 1fr; gap: 12px 4vw }
.story h2 { font-size: clamp(26px, 2.7vw, 42px); line-height: 1.08 }
.story p { font-size: clamp(18px, 1.45vw, 22px); line-height: 1.5; max-width: 34em }
.gallery { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(14px, 2vw, 32px); margin-top: clamp(64px, 8vw, 130px) }
.gallery img { width: 100%; height: auto; border-radius: 12px }
.gallery.n1, .gallery.n3 img:first-child { grid-column: 1 / -1 }
.gallery.n1 { grid-template-columns: 1fr }
.next { display: grid; gap: 14px; align-content: center; justify-items: start; min-height: 74svh; margin-top: clamp(60px, 8vw, 130px); padding-block: 60px; text-decoration: none; font-size: clamp(18px, 1.5vw, 22px); font-weight: 500 }
.next .big { font-weight: 700; transition: transform .5s var(--ease) }
@media (hover: hover) { .next:hover .big { transform: translateX(.08em) } }
@media (max-width: 860px) {
  .head, .facts, .story section { grid-template-columns: 1fr }
  .shots { padding: 0 0 60px var(--edge) } .d { border-radius: 12px 0 0 12px }
  .m { width: 24%; right: 20px; border-width: 4px; border-radius: 16px }
  .gallery { grid-template-columns: 1fr }
}
</style>
