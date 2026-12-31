<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import Awning from '../components/Awning.vue'
import CakeArt from '../components/CakeArt.vue'
import CakeDemo from '../components/CakeDemo.vue'
import HangingSign from '../components/HangingSign.vue'
import { LINKS } from '../shared/content'
import { L, euros } from '../lib/i18n'
import { site } from '../lib/site'
import { useZones } from '../lib/zones'

const page = ref<HTMLElement>()
const COLORS: Record<string, readonly [string, string]> = {
  green: ['#0b5b49', '#ffffff'], yellow: ['#ffc83d', '#0a3a30'], pale: ['#e3f0ea', '#0a3a30'], pink: ['#f8c6bf', '#0a3a30'],
}
useZones(page, (z) => COLORS[z])

const goods = computed(() => [
  [L('Un menu clair', 'A clear menu'), L('Tes produits, tes photos et tes prix, toujours à jour.', 'Your products, photos and prices, always up to date.')],
  [L('Des commandes rangées', 'Tidy orders'), L('Le client choisit, tu reçois tout d’un coup.', 'Customers choose, you get everything in one go.')],
  [L('Des rendez-vous simples', 'Easy bookings'), L('Il choisit son heure, sans dix messages.', 'They pick a time without ten messages.')],
])
const chat = computed<[0 | 1, string][]>(() => [
  [0, L('Bonjour ! Vous faites des gâteaux ?', 'Hi! Do you make birthday cakes?')], [1, L('Bonjour ! Oui, pour quand ?', 'Hi! Yes, for when?')],
  [0, L('Samedi', 'Saturday')], [1, L('Pour combien de personnes ?', 'For how many people?')], [0, L('8, peut-être 10', '8, maybe 10')], [1, L('Quel parfum ?', 'Which flavour?')],
  [0, L('Vous avez quoi ?', 'What do you have?')], [1, L('Pistache, fraise, chocolat', 'Pistachio, strawberry, chocolate')], [0, L('Pistache ! C’est combien ?', 'Pistachio! How much is it?')], [1, L('42 €. Samedi à quelle heure ?', '€42. What time on Saturday?')],
])
const steps = computed(() => [
  [L('On discute', 'We talk'), L('Tu me dis ce que tu vends et comment tu prends tes commandes.', 'You tell me what you sell and how orders reach you today.')],
  [L('Tu vois', 'You see it'), L('Je fais un premier modèle et tu me dis quoi changer.', 'I make a first model, and you tell me what to change.')],
  [L('Tu ouvres', 'You open'), L('On met le site en ligne et je te montre comment t’en servir.', 'We put it online and I show you how to use it.')],
])

// Les messages arrivent un par un quand la conversation entre à l'écran
const talk = ref<HTMLElement>()
const talking = ref(false)
let watcher: IntersectionObserver | undefined
onMounted(() => {
  watcher = new IntersectionObserver(([e]) => { if (e.isIntersecting) { talking.value = true; watcher?.disconnect() } }, { threshold: .15 })
  watcher.observe(talk.value!)
})
onBeforeUnmount(() => watcher?.disconnect())
</script>

<template>
  <div ref="page" class="gds">
    <section data-zone="green" class="hero">
      <Awning />
      <div class="wrap in">
        <div>
          <h1>{{ L('Des sites pour petits commerces.', 'Websites for small shops.') }}</h1>
          <p class="sub">{{ L('Je suis Gabriel, développeur web freelance. Je fais ton site du premier dessin à la mise en ligne.', 'I am Gabriel, a freelance web developer. I make your website, from the first sketch to launch.') }}</p>
          <div class="row"><RouterLink class="btn" to="/contact?sujet=site">{{ L('Parler de ton site', 'Talk about your website') }}</RouterLink><a class="btn line" href="#demo">{{ L('Essayer la démo', 'Try the demo') }}</a></div>
        </div>
        <HangingSign>{{ L('Ouvert', 'Open') }}</HangingSign>
      </div>
      <div class="counter" aria-hidden="true"><CakeArt kind="strawberry" /><CakeArt kind="pistachio" /><CakeArt kind="chocolate" /></div>
    </section>

    <section data-zone="yellow" class="wrap pad">
      <h2>{{ L('Ta boutique, mais en ligne.', 'Your shop, but online.') }}</h2>
      <ul class="shelf">
        <li v-for="([name, text], i) in goods" :key="i">
          <svg v-if="i === 0" viewBox="0 0 220 220" aria-hidden="true"><g transform="rotate(-5 110 110)"><rect x="40" y="14" width="140" height="196" rx="12" fill="#fff" /><path d="M66 50h88" stroke="#0b5b49" stroke-width="14" /><path d="M66 90h52M66 122h52M66 154h52" stroke="#0a3a30" stroke-width="9" /><path d="M136 90h20M136 122h20M136 154h20" stroke="#ffc83d" stroke-width="9" /></g></svg>
          <svg v-else-if="i === 1" viewBox="0 0 220 220" aria-hidden="true"><path d="M34 74H186L198 210H22Z" fill="#0b5b49" /><path d="M76 96V62a34 34 0 0 1 68 0V96" fill="none" stroke="#0a3a30" stroke-width="12" /><path d="M78 150l24 24 44-46" fill="none" stroke="#fff" stroke-width="16" /></svg>
          <svg v-else viewBox="0 0 220 220" aria-hidden="true"><rect x="22" y="34" width="176" height="176" rx="18" fill="#fff" /><path d="M22 84V52a18 18 0 0 1 18-18H180a18 18 0 0 1 18 18V84Z" fill="#e4574c" /><path d="M66 18V50M154 18V50" stroke="#0a3a30" stroke-width="13" stroke-linecap="round" /><rect v-for="n in 12" :key="n" :x="46 + (n - 1) % 4 * 36" :y="104 + Math.floor((n - 1) / 4) * 34" width="22" height="22" rx="5" :fill="n === 7 ? '#0b5b49' : '#cfe3db'" /></svg>
          <div class="text"><h3>{{ name }}</h3><p>{{ text }}</p></div>
        </li>
      </ul>
    </section>

    <section data-zone="pale" class="wrap pad messages">
      <h2>{{ L('Dix messages. Un gâteau.', 'Ten messages. One cake.') }}</h2>
      <ol ref="talk" :class="{ talking }"><li v-for="([me, text], i) in chat" :key="i" :class="{ me }" :style="{ '--n': i }"><span>{{ text }}</span></li></ol>
    </section>

    <section id="demo" data-zone="green" class="wrap pad">
      <h2>{{ L('Ou une seule commande.', 'Or just one order.') }}</h2>
      <CakeDemo />
    </section>

    <section data-zone="pink" class="wrap pad">
      <h2>{{ L('Comment ça marche', 'How it works') }}</h2>
      <ol class="steps"><li v-for="([name, text], i) in steps" :key="i"><b aria-hidden="true">{{ i + 1 }}</b><h3>{{ name }}</h3><p>{{ text }}</p></li></ol>
    </section>

    <section data-zone="yellow" class="wrap pad price">
      <div v-if="site.settings.priceFrom" class="tag"><span>{{ L('À partir de', 'From') }}</span><strong>{{ euros(site.settings.priceFrom) }}</strong></div>
      <div>
        <h2>{{ L('Un prix fixe.', 'One fixed price.') }}</h2>
        <p class="sub">{{ L("Je te l'annonce avant de commencer, selon ce dont tu as besoin.", 'You know it before I start, based on what you need.') }}</p>
        <p class="sub">{{ L('Le nom de domaine et les frais de paiement en ligne se paient à part.', 'The domain name and online payment fees are paid separately.') }}</p>
      </div>
    </section>

    <section data-zone="green" class="end">
      <Awning />
      <div class="wrap">
        <h2>{{ L('Tu as un commerce ?', 'Do you run a shop?') }}</h2>
        <p class="sub">{{ L('Raconte-moi ce que tu vends, ou envoie-moi « SITE » en message sur Instagram.', 'Tell me what you sell, or send me “SITE” in a message on Instagram.') }}</p>
        <div class="row">
          <RouterLink class="btn" to="/contact?sujet=site">{{ L("M'écrire", 'Write to me') }}</RouterLink>
          <a class="btn line" :href="LINKS.instagram" target="_blank" rel="noopener">@gdsolutions.web</a>
          <a v-if="site.settings.bookingUrl" class="btn line" :href="site.settings.bookingUrl" target="_blank" rel="noopener">{{ L('Prendre rendez-vous', 'Book a call') }}</a>
        </div>
        <img src="/gdsolutions.svg" alt="GDSolutions" height="70" loading="lazy">
      </div>
    </section>
  </div>
</template>

<style scoped>
.gds { overflow-x: clip; font-family: Gabarito, sans-serif; font-size: 19px; line-height: 1.4 }
.pad { padding-block: clamp(80px, 10vw, 160px) }
h1, h2, h3 { font-weight: 800; letter-spacing: -.025em }
h1 { font-size: clamp(50px, 8.6vw, 150px); line-height: .93; max-width: 7.5em }
h2 { font-size: clamp(42px, 6.4vw, 108px); line-height: .95; max-width: 11em; margin-bottom: clamp(34px, 4.5vw, 70px) }
h3 { font-size: clamp(27px, 2.5vw, 38px); line-height: 1.05 }
.sub { font-size: clamp(20px, 1.7vw, 25px); font-weight: 500; line-height: 1.35; max-width: 27em }
.btn { min-height: 58px; padding: 0 28px; border-radius: 14px; font-weight: 700; font-size: 20px }
.btn:not(.line) { background: #ffc83d; color: #0a3a30 }

.in { display: grid; grid-template-columns: 1fr auto; gap: 20px 5vw; align-items: start; padding-block: clamp(46px, 5vw, 80px) clamp(56px, 5vw, 90px) }
.hero { position: relative }
.counter { position: absolute; right: 0; bottom: 0; width: 50%; display: grid; grid-template-columns: 1fr 1.3fr 1fr; align-items: end; padding: 0 var(--edge) 0 1.5vw; border-bottom: clamp(20px, 2.4vw, 40px) solid #0a3a30 }
.counter svg { margin-bottom: -4px }
.hero .sub { margin: 24px 0 30px }
.hero .hang { margin-top: calc(clamp(46px, 5vw, 80px) * -1 - 6px) }

.shelf { display: grid; grid-template-columns: repeat(3, 1fr); column-gap: 0 }
.shelf svg { width: min(68%, 230px); display: block; margin: 0 auto; transition: transform .5s cubic-bezier(.3, 1.6, .5, 1); transform-origin: 50% 100% }
.shelf li:hover svg { transform: translateY(-14px) rotate(-3deg) }
.text { border-top: 18px solid #0a3a30; padding: 26px 30px 0 0 }
.text p { margin-top: 10px; max-width: 18em; font-size: 21px }

.messages { display: grid; grid-template-columns: .8fr 1fr; gap: 0 5vw; align-items: start }
.messages h2 { position: sticky; top: 100px }
.messages ol { display: grid; gap: 12px }
.messages li { display: flex; opacity: 0 }
.messages li span { max-width: 84%; padding: 15px 24px; border-radius: 28px 28px 28px 7px; background: #fff; color: #0a3a30; font-size: clamp(20px, 1.8vw, 26px); font-weight: 500; line-height: 1.2 }
.messages .me { justify-content: flex-end }
.messages .me span { background: #ffc83d; border-radius: 28px 28px 7px 28px }
.talking li { opacity: 1; animation: pop .45s calc(var(--n) * .28s) cubic-bezier(.3, 1.5, .5, 1) backwards }
@keyframes pop { from { opacity: 0; transform: translateY(16px) scale(.9) } }

.steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 30px clamp(20px, 3vw, 50px) }
.steps li { background: #fff; color: #0a3a30; border-radius: 26px; padding: 26px 30px 34px; box-shadow: 10px 12px 0 #e4574c }
.steps b { display: block; font-size: clamp(90px, 9vw, 150px); line-height: .95; font-weight: 800; color: #0b5b49; letter-spacing: -.04em }
.steps p { margin-top: 10px; font-size: 21px; line-height: 1.35 }

.price { display: grid; grid-template-columns: auto 1fr; gap: 40px 7vw; align-items: center }
.price h2 { margin-bottom: 22px }
.price .sub + .sub { margin-top: 12px }
.tag { position: relative; rotate: -4deg; padding: 44px 56px 40px 92px; background: #0b5b49; color: #fff; clip-path: polygon(0 50%, 60px 0, 100% 0, 100% 100%, 60px 100%); transition: rotate .6s cubic-bezier(.3, 1.6, .5, 1); transform-origin: 40px 50% }
.tag::before { content: ''; position: absolute; left: 44px; top: calc(50% - 12px); width: 24px; height: 24px; border-radius: 50%; background: var(--c) }
.tag:hover { rotate: 3deg }
.tag span { display: block; font-size: 26px; font-weight: 700 }
.tag strong { font-size: clamp(74px, 9vw, 150px); line-height: .95; font-weight: 800; letter-spacing: -.04em; white-space: nowrap }

.end .wrap { padding-block: clamp(50px, 6vw, 100px) clamp(50px, 6vw, 90px); display: grid; gap: 24px; justify-items: start }
.end h2 { margin: 0 }
.end img { height: 70px; width: auto; margin-top: 40px }

@media (max-width: 860px) {
  .in { grid-template-columns: 1fr } .hero .hang { order: -1; justify-self: end; margin-bottom: 6px }
  .in { padding-bottom: 40px } .counter { position: static; width: auto; padding: 0 var(--edge); margin-bottom: 0 }
  .shelf { grid-template-columns: 1fr; gap: 44px } .shelf li { display: grid; grid-template-columns: 1fr } .shelf svg { width: 150px; margin: 0 0 0 10px } .text { padding-top: 18px }
  .messages, .steps, .price { grid-template-columns: 1fr } .messages h2 { position: static }
  .price { justify-items: start } .tag { padding: 34px 34px 30px 78px }
}
@media (prefers-reduced-motion: reduce) { .messages li { opacity: 1 } }
</style>
