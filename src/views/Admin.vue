<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import type { Entry, Project, Site } from '../shared/content'
import ProjectForm from '../components/admin/ProjectForm.vue'
import EntryForm from '../components/admin/EntryForm.vue'
import TextPair from '../components/admin/TextPair.vue'

interface Version { id: number; publishedAt: string; publishedBy: string }
interface State { site: Site; rev: number; updatedAt: string; dirty: boolean; missing: string[]; versions: Version[]; username?: string }

const screen = ref<'wait' | 'login' | 'edit'>('wait')
const login = reactive({ username: '', password: '', error: '', busy: false })
const s = reactive<{ data: State | null }>({ data: null })
const tab = ref<'projects' | 'journey' | 'settings' | 'versions'>('projects')
const picked = reactive({ projects: 0, journey: 0 })
const saving = ref<'saved' | 'pending' | 'error'>('saved')
const message = ref('')
const publishing = ref(false)
const preview = ref(false)
const phone = ref(false)
const frame = ref<HTMLIFrameElement>()
const ask = reactive({ text: '', action: '', run: () => {} })
const askBox = ref<HTMLDialogElement>()

async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const r = await fetch(`/api/admin${path}`, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined })
  const d = await r.json().catch(() => ({}))
  if (r.status === 401 && path !== '/login') screen.value = 'login'
  if (!r.ok) throw new Error(d.error || 'Le serveur ne répond pas.')
  return d as T
}

let quiet = false
function take(state: State) {
  quiet = true
  s.data = { ...s.data, ...state }
  picked.projects = Math.min(picked.projects, state.site.projects.length - 1)
  picked.journey = Math.min(picked.journey, state.site.journey.length - 1)
  saving.value = 'saved'
}
async function open() {
  try { take(await api<State>('/state')); screen.value = 'edit' } catch { screen.value = 'login' }
}
async function signIn() {
  login.busy = true
  login.error = ''
  try {
    await api('/login', 'POST', { username: login.username, password: login.password })
    login.password = ''
    // Session expirée en plein travail : on garde ce qui est à l'écran et on enregistre
    if (s.data && saving.value !== 'saved') { screen.value = 'edit'; schedule() } else await open()
  } catch (err) { login.error = (err as Error).message }
  login.busy = false
}
async function signOut() { await flush(); await api('/logout', 'POST').catch(() => {}); s.data = null; screen.value = 'login' }

/* Le brouillon s'enregistre tout seul, une seconde après la dernière frappe */
let timer = 0
let sending: Promise<void> | null = null
function schedule() { saving.value = 'pending'; clearTimeout(timer); timer = window.setTimeout(save, 900) }
async function save(): Promise<void> {
  if (sending) { await sending; return save() }
  const d = s.data
  if (!d || saving.value === 'saved') return
  const sent = JSON.stringify(d.site)
  sending = (async () => {
    try {
      const r = await api<Pick<State, 'rev' | 'updatedAt' | 'dirty' | 'missing'>>('/draft', 'PUT', { site: JSON.parse(sent), rev: d.rev })
      Object.assign(d, r)
      message.value = ''
      if (JSON.stringify(d.site) === sent) saving.value = 'saved'
      else schedule()
      refresh()
    } catch (err) { saving.value = 'error'; message.value = (err as Error).message }
  })()
  await sending
  sending = null
}
async function flush() { clearTimeout(timer); await save() }
watch(() => s.data?.site, () => { if (quiet) { quiet = false; return } if (screen.value === 'edit') schedule() }, { deep: true })

async function publish() {
  publishing.value = true
  await flush()
  if (saving.value === 'saved') {
    try { take(await api<State>('/publish', 'POST', { rev: s.data!.rev })); message.value = 'Publié. Le site est à jour.' } catch (err) { message.value = (err as Error).message }
  }
  publishing.value = false
}
function confirm(text: string, action: string, run: () => void) { Object.assign(ask, { text, action, run }); askBox.value?.showModal() }
function restore(v: Version) {
  confirm(`Remettre la version du ${when(v.publishedAt)} dans le brouillon ? Elle remplace ton brouillon actuel. Le site en ligne ne change pas avant que tu publies.`, 'Remettre cette version', async () => {
    await flush()
    try { take(await api<State>(`/versions/${v.id}/restore`, 'POST')); message.value = 'Version remise dans le brouillon.'; refresh() } catch (err) { message.value = (err as Error).message }
  })
}

const when = (iso: string) => new Date(iso).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' })
const list = computed(() => (tab.value === 'journey' ? s.data!.site.journey : s.data!.site.projects) as (Project | Entry)[])
const index = computed({ get: () => picked[tab.value === 'journey' ? 'journey' : 'projects'], set: (v) => { picked[tab.value === 'journey' ? 'journey' : 'projects'] = v } })
const label = (x: Project | Entry) => ('name' in x ? x.name.fr : x.title.fr) || 'Sans nom'

function move(i: number, by: number) {
  const a = list.value
  const [x] = a.splice(i, 1)
  a.splice(i + by, 0, x)
  if (index.value === i) index.value = i + by
  else if (index.value === i + by) index.value = i
}
function add() {
  const taken = new Set(list.value.map((x) => x.id))
  let n = 1
  const base = tab.value === 'journey' ? 'etape' : 'projet'
  while (taken.has(`${base}-${n}`)) n++
  const none = () => ({ fr: '', en: '' })
  const month = new Date().toISOString().slice(0, 7)
  if (tab.value === 'journey') s.data!.site.journey.unshift({ id: `etape-${n}`, kind: 'work', visible: false, title: none(), place: none(), start: month, end: '', detail: none(), award: none() })
  else s.data!.site.projects.unshift({ id: `projet-${n}`, name: none(), kind: 'personal', featured: false, visible: false, color: '#2f6680', ink: '#ffffff', tagline: none(), summary: none(), period: '', role: none(), tech: [], url: '', code: '', desktop: '', mobile: '', gallery: [], blocks: [] })
  index.value = 0
}
function remove() {
  const x = list.value[index.value]
  confirm(`Supprimer « ${label(x)} » du brouillon ? Tu pourras le retrouver dans une version déjà publiée.`, 'Supprimer', () => { list.value.splice(index.value, 1); index.value = Math.max(0, index.value - 1) })
}
const skill = (g: Site['skills'][number]) => ({ get value() { return g.items.join(', ') }, set value(v: string) { g.items = v.split(',').map((x) => x.trim()).filter(Boolean) } })

const address = computed(() => {
  if (tab.value === 'journey') return '/experience?preview'
  const p = s.data?.site.projects[picked.projects]
  return tab.value === 'projects' && p?.visible ? `/projects/${p.id}?preview` : '/?preview'
})
// L'aperçu montre une fenêtre de 1280 px réduite à la place disponible
const view = ref<HTMLElement>()
const zoom = ref(.5)
const sizer = new ResizeObserver(([e]) => { zoom.value = e.contentRect.width / 1280 })
watch(view, (el) => { sizer.disconnect(); if (el) sizer.observe(el) })
function refresh() { if (preview.value) frame.value?.contentWindow?.location.reload() }

const leave = (e: BeforeUnloadEvent) => { if (screen.value === 'edit' && saving.value !== 'saved') e.preventDefault() }
onMounted(() => { open(); addEventListener('beforeunload', leave) })
onBeforeUnmount(() => { removeEventListener('beforeunload', leave); clearTimeout(timer); sizer.disconnect() })
</script>

<template>
  <div class="admin" lang="fr">
    <form v-if="screen === 'login'" class="login" @submit.prevent="signIn">
      <h1>Administration</h1>
      <p v-if="s.data">Ta session a expiré. Reconnecte-toi, ton travail est toujours là.</p>
      <div><label for="a-user">Identifiant</label><input id="a-user" v-model="login.username" autocomplete="username" required></div>
      <div><label for="a-pass">Mot de passe</label><input id="a-pass" v-model="login.password" type="password" autocomplete="current-password" required></div>
      <p v-if="login.error" class="bad" role="alert">{{ login.error }}</p>
      <button class="main" :disabled="login.busy">{{ login.busy ? 'Connexion' : 'Se connecter' }}</button>
      <RouterLink to="/">Retour au site</RouterLink>
    </form>

    <template v-else-if="screen === 'edit' && s.data">
      <header>
        <a href="/" class="home">Gabriel Dahan</a>
        <p class="state" role="status">
          <span v-if="saving === 'pending'">Enregistrement du brouillon</span>
          <span v-else-if="saving === 'error'" class="bad">Brouillon non enregistré. {{ message }}</span>
          <span v-else-if="message">{{ message }}</span>
          <span v-else-if="s.data.dirty">Brouillon enregistré, pas encore publié</span>
          <span v-else>Tout est en ligne</span>
        </p>
        <button v-if="saving === 'error'" type="button" class="plain" @click="save">Réessayer</button>
        <button type="button" class="plain" :aria-pressed="preview" @click="preview = !preview">{{ preview ? "Fermer l'aperçu" : 'Aperçu' }}</button>
        <button type="button" class="main" :disabled="publishing || saving === 'error' || (!s.data.dirty && saving === 'saved')" @click="publish">{{ publishing ? 'Publication' : 'Publier' }}</button>
      </header>
      <nav aria-label="Rubriques">
        <button v-for="[k, name] in ([['projects', 'Projets'], ['journey', 'Parcours'], ['settings', 'Réglages'], ['versions', 'Versions']] as const)" :key="k" type="button" :aria-current="tab === k ? 'page' : undefined" @click="tab = k">{{ name }}</button>
        <button type="button" class="out" @click="signOut">Se déconnecter</button>
      </nav>
      <ul v-if="s.data.missing.length" class="missing"><li v-for="m in s.data.missing.slice(0, 4)" :key="m">{{ m }}</li></ul>

      <div class="body" :class="{ split: preview }">
        <div v-if="tab === 'projects' || tab === 'journey'" class="edit">
          <aside>
            <button type="button" class="plain" @click="add">{{ tab === 'projects' ? 'Ajouter un projet' : 'Ajouter une étape' }}</button>
            <ol>
              <li v-for="(x, i) in list" :key="x.id" :class="{ on: i === index, off: !x.visible }">
                <button type="button" class="pick" :aria-current="i === index" @click="index = i"><i v-if="'color' in x" :style="{ background: x.color }"></i><span>{{ label(x) }}<small>{{ [!x.visible && 'masqué', 'featured' in x && x.featured && 'vedette', 'start' in x && x.start].filter(Boolean).join(', ') }}</small></span></button>
                <template v-if="tab === 'projects'">
                  <button type="button" :disabled="!i" :aria-label="`Monter ${label(x)}`" @click="move(i, -1)"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 12l6-6 6 6" /></svg></button>
                  <button type="button" :disabled="i === list.length - 1" :aria-label="`Descendre ${label(x)}`" @click="move(i, 1)"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 8l6 6 6-6" /></svg></button>
                </template>
              </li>
            </ol>
            <p v-if="tab === 'journey'" class="note">Le site range les étapes par date.</p>
          </aside>
          <section v-if="list[index]" :key="tab + index">
            <div class="title"><h1>{{ label(list[index]) }}</h1><button type="button" class="text" @click="remove">Supprimer</button></div>
            <ProjectForm v-if="tab === 'projects'" v-model="s.data.site.projects[index]" />
            <EntryForm v-else v-model="s.data.site.journey[index]" />
          </section>
        </div>

        <section v-else-if="tab === 'settings'" class="form narrow">
          <h1>Réglages</h1>
          <div><label for="s-book">Lien de prise de rendez-vous<small>Tant que ce champ est vide, le bouton n'apparaît pas sur le site.</small></label><input id="s-book" v-model.lazy="s.data.site.settings.bookingUrl" inputmode="url" placeholder="https://cal.com/"></div>
          <div><label for="s-price">Prix de départ, en euros<small>0 pour ne rien afficher.</small></label><input id="s-price" v-model.number="s.data.site.settings.priceFrom" type="number" min="0" step="10"></div>
          <TextPair v-model="s.data.site.settings.seeking" label="Ce que tu cherches" hint="Affiché aux recruteurs. Vide pour le masquer." />
          <h2>Compétences</h2>
          <div v-for="g in s.data.site.skills" :key="g.id" class="item"><TextPair v-model="g.name" label="Groupe" :max="60" /><div><label :for="`k-${g.id}`">Liste, séparée par des virgules</label><textarea :id="`k-${g.id}`" v-model.lazy="skill(g).value" rows="3"></textarea></div></div>
          <h2>Langues</h2>
          <div v-for="g in s.data.site.languages" :key="g.id" class="item"><TextPair v-model="g.name" label="Langue" :max="40" /><TextPair v-model="g.level" label="Niveau" :max="40" /></div>
        </section>

        <section v-else class="narrow">
          <h1>Versions</h1>
          <p class="note">Chaque publication est gardée. Tu peux en remettre une dans le brouillon, la vérifier, puis publier.</p>
          <ol class="versions"><li v-for="(v, i) in s.data.versions" :key="v.id"><span>{{ when(v.publishedAt) }}<small v-if="!i">en ligne</small></span><button type="button" class="plain" @click="restore(v)">Remettre dans le brouillon</button></li></ol>
        </section>

        <div v-if="preview" class="preview">
          <div class="how"><button type="button" :aria-pressed="!phone" @click="phone = false">Ordinateur</button><button type="button" :aria-pressed="phone" @click="phone = true">Téléphone</button><a :href="address" target="_blank">Ouvrir en grand</a></div>
          <div ref="view" class="view" :class="{ phone }" :style="{ '--k': zoom }"><iframe ref="frame" :key="address" :src="address" title="Aperçu du brouillon"></iframe></div>
        </div>
      </div>
    </template>

    <dialog ref="askBox" aria-labelledby="ask-text"><p id="ask-text">{{ ask.text }}</p><div><button type="button" class="plain" @click="askBox?.close()">Annuler</button><button type="button" class="main" @click="askBox?.close(); ask.run()">{{ ask.action }}</button></div></dialog>
  </div>
</template>

<style>
/* Non scopé : les formulaires sont dans des composants enfants, tout reste sous .admin */
.admin { background: #fff; color: #11151f; min-height: 100svh; font-size: 16px; --i: #11151f; --c: #fff }
.admin h1 { font-size: 32px } .admin h2 { font-size: 24px; margin-top: 16px } .admin h3 { font-size: 20px; margin-bottom: 14px }
.admin label, .admin legend, .admin .lab { display: block; font-weight: 600; margin-bottom: 5px }
.admin small { display: block; font-size: 14px; font-weight: 400; color: #4d5566 }
.admin input:not([type=checkbox]):not([type=color]), .admin textarea, .admin select { width: 100%; min-height: 46px; padding: 9px 12px; border: 1.5px solid #808899; border-radius: 8px; background: #fff; color: inherit; font-size: 16px; line-height: 1.4 }
.admin textarea { resize: vertical; field-sizing: content }
.admin input[type=checkbox] { width: 20px; height: 20px; accent-color: #0b5b49 }
.admin input[type=color] { border: 1.5px solid #808899; border-radius: 8px; background: #fff; cursor: pointer }
.admin .main, .admin .plain { display: inline-flex; align-items: center; justify-content: center; min-height: 46px; padding: 0 18px; border-radius: 8px; font-weight: 600; box-shadow: inset 0 0 0 1.5px #11151f }
.admin .main { background: #11151f; color: #fff } .admin .main:disabled { background: #d9dce3; color: #4d5566; box-shadow: none; cursor: default }
.admin .plain:hover, .admin .plain[aria-pressed=true] { background: #eef0f4 }
.admin .text { min-height: 44px; font-weight: 600; text-decoration: underline; text-underline-offset: 4px; justify-self: start }
.admin .bad { color: #a81810; font-weight: 600 }
.admin .note { color: #4d5566; max-width: 40em }
.admin .form { display: grid; gap: 26px }
.admin .checks { display: flex; flex-wrap: wrap; gap: 8px 28px } .admin .checks label { display: inline-flex; align-items: center; gap: 10px; min-height: 44px; margin: 0; cursor: pointer }
.admin .two { display: grid; grid-template-columns: 1fr 1fr; gap: 20px 16px } .admin .two > div { display: grid; align-content: end } .admin .two > .image { align-content: start }
.admin .item { display: grid; gap: 16px; padding: 18px; border-radius: 12px; background: #f5f6f9; margin-bottom: 14px }
@media (max-width: 560px) { .admin .two { grid-template-columns: 1fr } }
</style>

<style scoped>
.login > a { min-height: 44px; display: inline-flex; align-items: center }
.login { display: grid; gap: 18px; width: min(380px, 100% - 40px); margin: 0 auto; padding-top: 18vh }
header { position: sticky; top: 0; z-index: 10; display: flex; flex-wrap: wrap; align-items: center; gap: 10px 14px; padding: 12px 24px; background: #fff; border-bottom: 1.5px solid #d9dce3 }
.home { font-weight: 700; font-size: 18px; text-decoration: none } .state { margin-left: auto; font-size: 15px }
nav { display: flex; flex-wrap: wrap; gap: 4px 26px; padding: 8px 24px 0 }
nav button { min-height: 46px; font-weight: 500; border-bottom: 3px solid transparent } nav [aria-current] { border-color: #11151f; font-weight: 700 } .out { margin-left: auto }
.missing { margin: 16px 24px 0; padding: 14px 18px; border-radius: 10px; background: #fff1c9; font-weight: 500 }
.body { padding: 26px 24px 80px } .split { display: grid; grid-template-columns: minmax(0, 1fr) minmax(360px, .9fr); gap: 28px }
.edit { display: grid; grid-template-columns: 270px minmax(0, 820px); gap: 40px; align-items: start } .split .edit { grid-template-columns: 210px minmax(0, 1fr); gap: 24px }
aside ol { margin-top: 14px } aside li { display: grid; grid-template-columns: 1fr 34px 34px; border-radius: 8px } aside li.on { background: #eef0f4 }
.pick { display: flex; align-items: center; gap: 11px; min-height: 48px; padding: 5px 10px; text-align: left; font-weight: 600; line-height: 1.2 } .off .pick span { font-weight: 400 }
.pick i { flex: none; width: 15px; height: 15px; border-radius: 4px }
aside svg { width: 20px; margin: auto; display: block; fill: none; stroke: currentColor; stroke-width: 2.2 } aside button:disabled { opacity: .25; cursor: default }
.title { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 20px }
.narrow { max-width: 760px } .versions { margin-top: 20px } .versions li { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding: 12px 0; border-bottom: 1.5px solid #d9dce3; font-weight: 500 }
.preview { position: sticky; top: 90px; align-self: start } .how { display: flex; gap: 20px } .how > * { min-height: 44px; display: inline-flex; align-items: center; font-weight: 500 } .how [aria-pressed=true] { font-weight: 700; text-decoration: underline; text-underline-offset: 5px } .how a { margin-left: auto }
.view { height: calc(100svh - 170px); border: 1.5px solid #808899; border-radius: 12px; overflow: hidden} iframe { border: 0; width: 1280px; height: calc(100% / var(--k)); transform-origin: 0 0; transform: scale(var(--k)) }
.view.phone { width: 390px; max-width: 100%; margin: 0 auto } .phone iframe { width: 100%; height: 100%; transform: none }
dialog { border: 0; border-radius: 14px; padding: 26px; max-width: 460px; color: inherit; box-shadow: 0 24px 70px #0006 } dialog::backdrop { background: #0008 } dialog div { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 10px; margin-top: 22px }
@media (max-width: 1000px) { .split { grid-template-columns: 1fr } .preview { position: static; order: -1 } .view { height: 70svh } }
@media (max-width: 800px) { .edit, .split .edit { grid-template-columns: 1fr } header, nav, .body { padding-inline: 16px } .state { order: 5; width: 100%; margin: 0 } }
</style>
