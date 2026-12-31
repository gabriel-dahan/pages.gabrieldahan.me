<script setup lang="ts">
import { computed, nextTick, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import CopyMail from '../components/CopyMail.vue'
import { LINKS, MAIL } from '../shared/content'
import { L } from '../lib/i18n'
import { site } from '../lib/site'

const topics = computed(() => [
  ['job', L('Un stage ou un emploi', 'An internship or a job')],
  ['site', L('Un site ou une app à faire', 'A website or an app to build')],
  ['other', L('Autre chose', 'Something else')],
] as const)
const wanted = String(useRoute().query.sujet ?? '')
const form = reactive({ topic: ['job', 'site'].includes(wanted) ? wanted : '', name: '', email: '', message: '', website: '' })
const touched = reactive<Record<string, boolean>>({})
const state = ref<'idle' | 'busy' | 'sent' | 'failed'>('idle')
const problem = ref('')
const el = ref<HTMLFormElement>()
const thanks = ref<HTMLElement>()

const errors = computed(() => ({
  name: form.name.trim() ? '' : L('Indiquez votre nom.', 'Enter your name.'),
  email: /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim()) ? '' : L('Indiquez une adresse complète, comme prenom@exemple.fr.', 'Enter a full address, such as name@example.com.'),
  message: form.message.trim().length >= 10 ? '' : L('Écrivez au moins une phrase.', 'Write at least one sentence.'),
}))
const show = (k: 'name' | 'email' | 'message') => (touched[k] ? errors.value[k] : '')

async function send() {
  Object.assign(touched, { name: true, email: true, message: true })
  await nextTick()
  const bad = el.value?.querySelector<HTMLElement>('[aria-invalid=true]')
  if (bad) return bad.focus()
  state.value = 'busy'
  try {
    const subject = topics.value.find(([k]) => k === form.topic)?.[1] ?? ''
    const r = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, subject }) })
    if (!r.ok) throw new Error(String(r.status))
    state.value = 'sent'
    await nextTick()
    thanks.value?.focus()
  } catch (err) {
    state.value = 'failed'
    problem.value = (err as Error).message === '429'
      ? L("Vous avez déjà envoyé plusieurs messages. Réessayez dans une heure, ou passez par l'e-mail.", 'You have already sent several messages. Try again in an hour, or use email.')
      : L("Le message n'est pas parti. Votre texte est toujours là : réessayez, ou envoyez-le par e-mail.", 'The message was not sent. Your text is still here: try again, or send it by email.')
  }
}
const mailto = computed(() => `mailto:${MAIL}?body=${encodeURIComponent(form.message)}`)
</script>

<template>
  <div class="wrap page">
    <div class="say">
      <h1 class="big">{{ L('Contact', 'Contact') }}</h1>
      <CopyMail class="mail" />
      <ul>
        <li v-if="site.settings.bookingUrl"><a class="btn" :href="site.settings.bookingUrl" target="_blank" rel="noopener">{{ L('Prendre rendez-vous', 'Book a call') }}</a></li>
        <li><a :href="LINKS.linkedin" target="_blank" rel="noopener">LinkedIn</a></li>
        <li><a :href="LINKS.instagram" target="_blank" rel="noopener">Instagram, @gdsolutions.web</a></li>
        <li><a :href="LINKS.github" target="_blank" rel="noopener">GitHub</a></li>
      </ul>
    </div>
    <div v-if="state === 'sent'" ref="thanks" class="thanks" tabindex="-1">
      <h2 class="mid">{{ L('Message envoyé.', 'Message sent.') }}</h2>
      <p class="lead">{{ L('Je réponds à', 'I will reply to') }} {{ form.email }}.</p>
    </div>
    <form v-else ref="el" novalidate @submit.prevent="send">
      <fieldset>
        <legend>{{ L('C’est à propos de', 'This is about') }}</legend>
        <label v-for="[k, name] in topics" :key="k" class="topic"><input v-model="form.topic" type="radio" name="topic" :value="k"><span>{{ name }}</span></label>
      </fieldset>
      <div class="field"><label for="f-name">{{ L('Nom', 'Name') }}</label>
        <input id="f-name" v-model="form.name" autocomplete="name" maxlength="100" :aria-invalid="Boolean(show('name'))" aria-describedby="e-name" @blur="touched.name = Boolean(form.name)"><p id="e-name" class="err">{{ show('name') }}</p></div>
      <div class="field"><label for="f-email">E-mail</label>
        <input id="f-email" v-model="form.email" type="email" autocomplete="email" maxlength="200" :aria-invalid="Boolean(show('email'))" aria-describedby="e-email" @blur="touched.email = Boolean(form.email)"><p id="e-email" class="err">{{ show('email') }}</p></div>
      <div class="field"><label for="f-message">Message</label>
        <textarea id="f-message" v-model="form.message" rows="7" maxlength="6000" :aria-invalid="Boolean(show('message'))" aria-describedby="e-message" @blur="touched.message = Boolean(form.message)"></textarea><p id="e-message" class="err">{{ show('message') }}</p></div>
      <div class="sr" aria-hidden="true"><label>Website<input v-model="form.website" tabindex="-1" autocomplete="off"></label></div>
      <p v-if="state === 'failed'" class="problem" role="alert">{{ problem }} <a :href="mailto">{{ L("Ouvrir l'e-mail", 'Open email') }}</a></p>
      <button class="btn" :disabled="state === 'busy'">{{ state === 'busy' ? L('Envoi en cours', 'Sending') : L('Envoyer le message', 'Send message') }}</button>
      <p class="note">{{ L("Le message m'arrive par e-mail. Le site n'en garde pas de copie.", 'The message reaches me by email. This site keeps no copy.') }}</p>
    </form>
  </div>
</template>

<style scoped>
.page { display: grid; grid-template-columns: 1fr 1fr; gap: 50px 5vw; padding-block: clamp(20px, 5vh, 60px) 100px; align-items: start }
.say { display: grid; gap: 22px }
.big { font-size: clamp(56px, 9.5vw, 160px) }
.mail { font-size: clamp(20px, 1.9vw, 28px); letter-spacing: -.015em }
li a:not(.btn) { display: inline-flex; align-items: center; min-height: 44px }
li .btn { margin-bottom: 10px }
form { display: grid; gap: 14px; justify-items: start }
form > * { width: 100% }
legend, .field label { font-weight: 600; padding: 0; margin-bottom: 8px; display: block }
fieldset { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 10px }
.topic input { position: absolute; opacity: 0 }
.topic span { display: inline-flex; align-items: center; min-height: 46px; padding: 0 16px; border-radius: 10px; box-shadow: inset 0 0 0 2px var(--line); cursor: pointer; font-weight: 500; transition: background .2s, color .2s }
.topic span:hover { box-shadow: inset 0 0 0 2px var(--i) }
.topic input:checked + span { background: var(--i); color: var(--c) }
.topic input:focus-visible + span { outline: 3px solid var(--i); outline-offset: 3px }
.field input, textarea { width: 100%; min-height: 54px; padding: 13px 16px; border: 2px solid var(--i); border-radius: 10px; background: #fff; color: #0c2a1e; font-size: 17px }
textarea { resize: vertical; display: block }
.field [aria-invalid=true] { border-color: #b3170c }
.field :focus-visible { outline-offset: 2px }
.err { min-height: 24px; margin-top: 4px; font-size: 15px; font-weight: 600; color: #a1130a }
.problem { padding: 14px 18px; border-radius: 10px; background: #fff; color: #a1130a; font-weight: 500 }
.btn { width: auto; min-height: 56px; padding: 0 28px }
.note { font-size: 15px }
.thanks { display: grid; gap: 16px; outline: none; animation: in .6s var(--ease) }
@keyframes in { from { opacity: 0; transform: translateY(24px) } }
@media (max-width: 860px) { .page { grid-template-columns: 1fr } }
</style>
