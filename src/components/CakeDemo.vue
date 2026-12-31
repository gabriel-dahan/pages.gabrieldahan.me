<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import CakeArt, { type CakeKind } from './CakeArt.vue'
import { L, euros } from '../lib/i18n'
import { calm } from '../lib/theme'

/** Lundi Gâteau, la boutique inventée des publications de GDSolutions. Rien n'est envoyé. */
const cakes = computed<{ id: CakeKind; name: string; price: number }[]>(() => [
  { id: 'pistachio', name: L('Pistache', 'Pistachio'), price: 35 },
  { id: 'strawberry', name: L('Fraise', 'Strawberry'), price: 34 },
  { id: 'chocolate', name: L('Chocolat', 'Chocolate'), price: 32 },
])
const extra: Record<number, number> = { 6: 0, 8: 4, 10: 7, 12: 11 }
const times = computed(() => [L('Vendredi, 17 h', 'Friday, 5 pm'), L('Samedi, 10 h', 'Saturday, 10 am'), L('Samedi, 15 h', 'Saturday, 3 pm')])

const kind = ref<CakeKind>('pistachio')
const people = ref(8)
const message = ref(L('Joyeux anniversaire Lou', 'Happy birthday Lou'))
const time = ref(1)
const cake = computed(() => cakes.value.find((c) => c.id === kind.value)!)
const total = computed(() => cake.value.price + extra[people.value])

const ticket = ref<{ n: number; kind: CakeKind; people: number; message: string; time: number; total: number } | null>(null)
const slot = ref<HTMLElement>()
async function order() {
  ticket.value = { n: (ticket.value?.n ?? 0) + 1, kind: kind.value, people: people.value, message: message.value.trim(), time: time.value, total: total.value }
  await nextTick()
  if (slot.value!.getBoundingClientRect().top > innerHeight * .6) slot.value!.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' })
}
</script>

<template>
  <div class="demo">
    <div class="shop">
      <div class="top"><b>Lundi Gâteau</b><span>{{ L('Démo, marque inventée', 'Demo, invented brand') }}</span></div>
      <div class="cols">
        <div class="view"><CakeArt :kind="kind" :message="message" :size="{ 6: .82, 8: .94, 10: 1.06, 12: 1.18 }[people]" /></div>
        <form @submit.prevent="order">
          <fieldset><legend>{{ L('Quel gâteau ?', 'Which cake?') }}</legend>
            <div class="cakes"><label v-for="c in cakes" :key="c.id"><input v-model="kind" type="radio" name="cake" :value="c.id"><span><CakeArt :kind="c.id" /><b>{{ c.name }}</b>{{ L('dès', 'from') }} {{ euros(c.price) }}</span></label></div>
          </fieldset>
          <fieldset><legend>{{ L('Combien de personnes ?', 'How many people?') }}</legend>
            <div class="chips"><label v-for="n in [6, 8, 10, 12]" :key="n"><input v-model="people" type="radio" name="people" :value="n"><span>{{ n }}</span></label></div>
          </fieldset>
          <div><label class="lab" for="cake-message">{{ L('Message sur le gâteau', 'Message on the cake') }}</label><input id="cake-message" v-model="message" class="text" maxlength="28" autocomplete="off"></div>
          <fieldset><legend>{{ L('Retrait', 'Pick-up') }}</legend>
            <div class="chips wide"><label v-for="(t, i) in times" :key="i"><input v-model="time" type="radio" name="time" :value="i"><span>{{ t }}</span></label></div>
          </fieldset>
          <button class="order"><span>{{ L('Commander', 'Order') }}</span><span>{{ euros(total) }}</span></button>
        </form>
      </div>
    </div>

    <div ref="slot" class="side">
      <p class="who">{{ L('Chez le pâtissier', 'At the bakery') }}</p>
      <div class="printer" aria-hidden="true"></div>
      <div class="paper" aria-live="polite">
        <div v-if="ticket" :key="ticket.n" class="ticket">
          <div class="h"><h3>{{ L('Nouvelle commande', 'New order') }}</h3><CakeArt :kind="ticket.kind" /></div>
          <dl>
            <div><dt>{{ L('Gâteau', 'Cake') }}</dt><dd>{{ cakes.find((c) => c.id === ticket!.kind)!.name }}</dd></div>
            <div><dt>{{ L('Taille', 'Size') }}</dt><dd>{{ ticket.people }} {{ L('personnes', 'people') }}</dd></div>
            <div v-if="ticket.message"><dt>Message</dt><dd>{{ ticket.message }}</dd></div>
            <div><dt>{{ L('Retrait', 'Pick-up') }}</dt><dd>{{ times[ticket.time] }}</dd></div>
            <div class="sum"><dt>Total</dt><dd>{{ euros(ticket.total) }}</dd></div>
          </dl>
        </div>
        <p v-else class="empty">{{ L('Compose un gâteau, puis commande. Le ticket sort ici.', 'Make a cake and order it. The ticket comes out here.') }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.demo { display: grid; grid-template-columns: 1fr minmax(290px, 370px); gap: 30px clamp(24px, 4vw, 70px); align-items: start }
.shop { background: #fff; color: #0a3a30; border-radius: 28px; overflow: hidden; box-shadow: 14px 16px 0 #0a3a30 }
.top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 20px; padding: 18px 28px; border-bottom: 3px solid #e3f0ea }
.top b { font-weight: 800; font-size: 26px; letter-spacing: -.01em }
.top span { font-size: 16px; font-weight: 600 }
.cols { display: grid; grid-template-columns: 1fr 1.1fr }
.view { background: #e3f0ea; display: grid; place-items: center; padding: 30px clamp(20px, 3vw, 50px) }
.view svg { max-width: 420px }
form { display: grid; gap: 20px; padding: 26px 28px 30px; align-content: start }
legend, .lab { font-weight: 700; margin-bottom: 9px; padding: 0; display: block }
label { cursor: pointer }
label input { position: absolute; opacity: 0; pointer-events: none }
.cakes { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px }
.cakes span { display: grid; justify-items: center; text-align: center; padding: 10px 8px 12px; border-radius: 16px; background: #e3f0ea; font-size: 16px; line-height: 1.25; height: 100% }
.cakes svg { max-width: 92px }
.cakes b { font-weight: 800; font-size: 18px; margin-top: 4px }
.chips { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px }
.chips.wide { grid-template-columns: repeat(3, 1fr) }
.chips span { display: grid; place-items: center; text-align: center; min-height: 48px; padding: 4px 6px; border-radius: 13px; background: #e3f0ea; font-weight: 700; line-height: 1.15 }
label span { transition: background .2s, color .2s, box-shadow .2s }
label:hover span { box-shadow: inset 0 0 0 2px #0b5b49 }
.chips input:checked + span { background: #0b5b49; color: #fff }
.cakes input:checked + span { box-shadow: inset 0 0 0 4px #0b5b49 }
input:focus-visible + span { outline: 3px solid #0a3a30; outline-offset: 3px }
.text { width: 100%; min-height: 52px; padding: 8px 16px; border: 3px solid #0b5b49; border-radius: 13px; background: #fff; font-weight: 500; font-size: 19px }
.order { display: flex; justify-content: space-between; align-items: center; min-height: 62px; padding: 0 24px; border-radius: 16px; background: #ffc83d; font-weight: 800; font-size: 23px; transition: transform .15s }
.order:active { transform: scale(.98) }
@media (hover: hover) { .order:hover { background: #ffd566 } }

.side { scroll-margin-top: 90px; position: sticky; top: 90px }
.who { font-weight: 800; font-size: 26px; margin-bottom: 14px }
.printer { position: relative; z-index: 1; height: 26px; border-radius: 13px; background: #0a3a30; box-shadow: inset 0 -8px 0 #06251f }
.paper { margin: -8px 16px 0; overflow: hidden; min-height: 420px }
.empty { padding: 34px 6px; font-size: 21px; font-weight: 500; line-height: 1.35 }
.ticket { --z: 9px; background: #fff; color: #0a3a30; padding: 34px 26px 38px; mask: conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / calc(var(--z) * 2) 100%; animation: print 1.5s steps(16) }
@keyframes print { from { transform: translateY(-100%) } }
.h { display: grid; grid-template-columns: 1fr 104px; align-items: center; gap: 8px; margin-bottom: 14px }
h3 { font-weight: 800; font-size: 30px; line-height: 1; letter-spacing: -.02em }
dl div { display: flex; justify-content: space-between; gap: 18px; padding: 12px 0; border-top: 3px dashed #bcd3ca }
dd { font-weight: 700; text-align: right; overflow-wrap: anywhere }
.sum { border-top: 5px solid #0a3a30 !important; font-size: 30px; font-weight: 800 }
.sum dd { font-weight: 800 }
@media (max-width: 1080px) { .demo { grid-template-columns: 1fr } .side { position: static } .paper { min-height: 0; max-width: 420px } .printer { max-width: 452px } }
@media (max-width: 700px) { .cols { grid-template-columns: 1fr } form { padding: 22px 18px 24px } .top { padding: 16px 18px } .view { padding: 20px 50px } .shop { border-radius: 22px; box-shadow: 0 12px 0 #0a3a30 } }
</style>
