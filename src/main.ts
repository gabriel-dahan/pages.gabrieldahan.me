import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { router } from './router'
import { loadSite } from './lib/site'

loadSite().then(async () => {
  const app = createApp(App).use(router)
  await router.isReady()
  app.mount('#app')
}).catch((err) => {
  console.error(err)
  document.getElementById('app')!.innerHTML = '<p style="padding:2rem">Le site ne répond pas. / The site is not responding. <a href="mailto:work@gabrieldahan.me">work@gabrieldahan.me</a></p>'
})
