<script setup lang="ts">
import Awning from './Awning.vue'
import HangingSign from './HangingSign.vue'
import { L, euros } from '../lib/i18n'
import { site } from '../lib/site'
</script>

<template>
  <section class="shop" aria-labelledby="shop-title">
    <Awning />
    <div class="wrap in">
      <div>
        <h2 id="shop-title">{{ L('Des sites pour petits commerces.', 'Websites for small shops.') }}</h2>
        <p>{{ L('Tu as une boutique, un atelier, un salon ? Je dessine ton site, je le développe et je le mets en ligne.', 'Do you run a shop, a workshop or a salon? I design your website, build it and put it online.') }}</p>
        <div class="row"><RouterLink class="btn" to="/freelance">{{ L("Voir l'offre", 'See the offer') }}</RouterLink>
          <span v-if="site.settings.priceFrom" class="price">{{ L('À partir de', 'From') }} {{ euros(site.settings.priceFrom) }}</span></div>
      </div>
      <HangingSign>{{ L('Ouvert', 'Open') }}</HangingSign>
    </div>
  </section>
</template>

<style scoped>
.shop { overflow-x: clip; font-family: Gabarito, sans-serif; font-size: 19px }
.in { display: grid; grid-template-columns: 1fr auto; gap: 40px 6vw; align-items: start; padding-block: clamp(50px, 6vw, 96px) clamp(80px, 10vw, 150px) }
h2 { font-weight: 800; font-size: clamp(46px, 7.4vw, 126px); line-height: .95; letter-spacing: -.03em; max-width: 8.5em }
p { margin: 24px 0 30px; max-width: 30em; font-size: clamp(19px, 1.6vw, 23px); line-height: 1.35; font-weight: 500 }
.row { align-items: center; gap: 14px 24px }
.btn { background: #ffc83d; color: #0a3a30; font-weight: 700; font-size: 19px; min-height: 56px; padding: 0 28px; border-radius: 14px }
.price { font-weight: 700; font-size: 24px }
.hang { margin-top: calc(clamp(50px, 6vw, 96px) * -1 - 6px) }
@media (max-width: 860px) { .in { grid-template-columns: 1fr } .hang { order: -1; justify-self: end; margin-bottom: -14px } }
</style>
