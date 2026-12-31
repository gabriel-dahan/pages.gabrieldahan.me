<script setup lang="ts">
import TimeRibbon from '../components/TimeRibbon.vue'
import { L, period, tx } from '../lib/i18n'
import { journey, site } from '../lib/site'

const kinds = () => ({ work: L('Expérience', 'Work'), education: L('Formation', 'Education'), hackathon: 'Hackathon' })
</script>

<template>
  <div class="wrap page">
    <h1 class="big">{{ L('Parcours', 'Background') }}</h1>
    <div class="top">
      <p v-if="tx(site.settings.seeking)" class="lead">{{ tx(site.settings.seeking) }}</p>
      <RouterLink class="btn" to="/resume">{{ L('Voir le CV', 'View my resume') }}</RouterLink>
    </div>
    <TimeRibbon />
    <ol>
      <li v-for="e in journey" :key="e.id">
        <div class="when"><b>{{ kinds()[e.kind] }}</b><span>{{ period(e.start, e.end) }}</span></div>
        <div><h2>{{ tx(e.title) }}</h2><p class="place">{{ tx(e.place) }}</p></div>
        <div><p>{{ tx(e.detail) }}</p><p v-if="tx(e.award)" class="award">{{ tx(e.award) }}</p></div>
      </li>
    </ol>
    <section aria-labelledby="skills">
      <h2 id="skills" class="mid">{{ L('Compétences', 'Skills') }}</h2>
      <dl>
        <div v-for="g in site.skills" :key="g.id"><dt>{{ tx(g.name) }}</dt><dd>{{ g.items.join(', ') }}</dd></div>
        <div><dt>{{ L('Langues', 'Languages') }}</dt><dd><template v-for="(l, i) in site.languages" :key="l.id">{{ i ? ', ' : '' }}{{ tx(l.name) }} ({{ tx(l.level) }})</template></dd></div>
      </dl>
    </section>
  </div>
</template>

<style scoped>
.page { padding-block: clamp(20px, 5vh, 60px) 100px }
.top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 20px 40px; margin: 28px 0 clamp(44px, 5vw, 80px) }
li { display: grid; grid-template-columns: .8fr 1.1fr 1.3fr; gap: 8px 4vw; padding: 28px 0; border-bottom: 1px solid var(--line) }
.when span { display: block }
li h2 { font-size: clamp(23px, 2vw, 31px); line-height: 1.12 }
.place { margin-top: 6px; font-weight: 500 }
.award { margin-top: 10px; width: max-content; padding: 5px 12px; border-radius: 8px; background: #ffc94a; color: #431135; font-weight: 700 }
section { margin-top: clamp(70px, 9vw, 140px) }
dl { margin-top: 32px; border-top: 2px solid }
dl div { display: grid; grid-template-columns: .8fr 2.4fr; gap: 6px 4vw; padding: 22px 0; border-bottom: 1px solid var(--line) }
dt { font-weight: 700 }
dd { font-size: clamp(19px, 1.7vw, 26px); line-height: 1.4; letter-spacing: -.01em }
@media (max-width: 860px) { ol { border-top: 2px solid } li, dl div { grid-template-columns: 1fr } }
</style>
