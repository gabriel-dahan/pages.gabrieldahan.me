<script setup lang="ts">
import { LINKS } from '../shared/content'
import { L, period, tx } from '../lib/i18n'
import { journey, site } from '../lib/site'
</script>

<template>
  <section class="wrap" aria-labelledby="hiring-title">
    <div class="say">
      <h2 id="hiring-title" class="mid">{{ L('Vous recrutez ?', 'Hiring?') }}</h2>
      <p v-if="tx(site.settings.seeking)" class="lead">{{ tx(site.settings.seeking) }}</p>
      <div class="row">
        <RouterLink class="btn" to="/resume">{{ L('Voir le CV', 'View my resume') }}</RouterLink>
        <a class="btn line" :href="LINKS.github" target="_blank" rel="noopener">GitHub</a>
      </div>
    </div>
    <div>
      <ul>
        <li v-for="e in journey.slice(0, 5)" :key="e.id">
          <b>{{ tx(e.title) }}</b><span>{{ tx(e.place) }}</span>
          <small>{{ period(e.start, e.end) }}<template v-if="tx(e.award)">, <strong>{{ tx(e.award) }}</strong></template></small>
        </li>
      </ul>
      <RouterLink class="quiet" to="/experience">{{ L('Tout le parcours', 'Full background') }}</RouterLink>
    </div>
  </section>
</template>

<style scoped>
section { display: grid; grid-template-columns: .82fr 1fr; gap: 44px 4vw; padding-block: clamp(80px, 10vw, 160px) }
.say { display: grid; gap: 22px; align-content: start; justify-items: start }
ul { border-top: 2px solid; margin-bottom: 14px }
li { display: grid; grid-template-columns: 1.2fr 1fr; gap: 2px 24px; padding: 16px 0; border-bottom: 1px solid var(--line) }
b { font-size: 20px; font-weight: 600; letter-spacing: -.015em; line-height: 1.3 }
small { font-size: 15px; grid-column: 1 / -1 }
@media (max-width: 860px) { section { grid-template-columns: 1fr } li { grid-template-columns: 1fr } }
</style>
