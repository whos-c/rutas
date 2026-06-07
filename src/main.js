import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createI18n } from 'vue-i18n'
import router from './router/index.js'
import de from './i18n/de.json'
import App from './App.vue'
import 'leaflet/dist/leaflet.css'
import './style.css'

const i18n = createI18n({
  legacy: false,
  locale: 'de',
  messages: { de }
})

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.use(i18n)
app.mount('#app')
