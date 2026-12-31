<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { intro } from '../lib/intro'
import { L, lang, toggleLang } from '../lib/i18n'

const route = useRoute()
const menu = ref<HTMLDialogElement>()
const hidden = ref(false)
const bar = ref<HTMLElement>()
const links = () => [
  ['/projects', L('Projets', 'Projects')], ['/experience', L('Parcours', 'Background')],
  ['/freelance', 'Freelance'], ['/contact', 'Contact'],
] as const

// L'en-tête s'efface quand on descend et revient dès qu'on remonte
let last = 0
function onScroll() {
  const y = scrollY
  if (Math.abs(y - last) < 6) return
  hidden.value = y > last && y > 120 && intro.value === 1
  last = y
  // Ce qui colle en haut de l'écran se place sous l'en-tête quand il est là
  document.documentElement.style.setProperty('--header', hidden.value ? '0px' : `${bar.value?.offsetHeight ?? 0}px`)
}
onMounted(() => addEventListener('scroll', onScroll, { passive: true }))
onBeforeUnmount(() => removeEventListener('scroll', onScroll))
watch(() => route.fullPath, () => menu.value?.close())
</script>

<template>
  <header ref="bar" class="wrap site" :class="{ hidden, waiting: intro < 1 }">
    <RouterLink class="name" to="/"><span>Gabriel</span>&nbsp;<span>Dahan</span></RouterLink>
    <nav class="wide" :aria-label="L('Navigation principale', 'Main navigation')">
      <RouterLink v-for="[to, label] in links()" :key="to" :to="to">{{ label }}</RouterLink>
    </nav>
    <button type="button" class="lang wide" :lang="lang === 'fr' ? 'en' : 'fr'" @click="toggleLang">{{ lang === 'fr' ? 'English' : 'Français' }}</button>
    <button type="button" class="open" aria-haspopup="dialog" @click="menu?.showModal()">Menu</button>
  </header>
  <dialog ref="menu" :aria-label="L('Menu du site', 'Site menu')">
    <div class="top wrap"><RouterLink class="name" to="/" @click="menu?.close()">Gabriel Dahan</RouterLink><button type="button" @click="menu?.close()">{{ L('Fermer', 'Close') }}</button></div>
    <nav class="wrap">
      <RouterLink v-for="([to, label], i) in links()" :key="to" :to="to" :style="{ '--n': i }" @click="menu?.close()">{{ label }}</RouterLink>
    </nav>
    <div class="wrap end"><RouterLink to="/resume" @click="menu?.close()">{{ L('CV', 'Resume') }}</RouterLink><button type="button" :lang="lang === 'fr' ? 'en' : 'fr'" @click="toggleLang">{{ lang === 'fr' ? 'English' : 'Français' }}</button></div>
  </dialog>
</template>

<style scoped>
header { position: sticky; top: 0; z-index: 20; display: flex; align-items: center; gap: 28px; height: var(--bar); background: var(--c); font-weight: 500; transition: transform .35s var(--ease); view-transition-name: site-header }
header.hidden:not(:focus-within) { transform: translateY(-101%) }
.name { margin-right: auto; font-size: 19px; font-weight: 700; letter-spacing: -.04em; text-decoration: none; display: inline-flex; align-items: center; min-height: 44px }
/* Sur l'accueil, le grand nom vient se poser ici : on lui laisse la place */
.waiting .name span { opacity: 0 }
.waiting .name:focus-visible span { opacity: 1 }
nav.wide { display: flex; gap: 28px }
nav.wide a { display: inline-flex; align-items: center; min-height: 44px; text-decoration: none; background: linear-gradient(currentColor, currentColor) 0 calc(50% + 14px) / 0 2px no-repeat; transition: background-size .3s var(--ease) }
nav.wide a:hover, nav.wide a.router-link-active { background-size: 100% 2px }
.lang { min-height: 44px }
.lang:hover { text-decoration: underline; text-underline-offset: 6px; text-decoration-thickness: 2px }
.open { display: none; min-height: 44px; padding: 0 4px; font-weight: 600 }
dialog { width: 100vw; height: 100dvh; max-width: none; max-height: none; margin: 0; padding: 0; border: 0; background: var(--i); color: var(--c); overflow-y: auto }
dialog[open] { display: flex; flex-direction: column; animation: drop .4s var(--ease) }
dialog::selection { background: var(--c) }
@keyframes drop { from { clip-path: inset(0 0 100% 0) } to { clip-path: inset(0) } }
.top { display: flex; align-items: center; height: 76px; flex: none }
.top button, .end * { min-height: 48px; font-weight: 600; display: inline-flex; align-items: center }
dialog nav { margin-block: auto; display: grid; gap: 6px }
dialog nav a { width: max-content; font-size: min(15vw, 13vh); line-height: 1.02; font-weight: 700; letter-spacing: -.05em; text-decoration: none; animation: rise .5s calc(var(--n) * 45ms + 90ms) var(--ease) backwards }
@keyframes rise { from { transform: translateY(40px); opacity: 0 } }
.end { display: flex; gap: 28px; padding-block: 18px 26px }
@media (max-width: 760px) { .wide { display: none !important } .open { display: block } .top { height: 66px } }
</style>
