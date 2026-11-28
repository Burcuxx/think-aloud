import { createPinia } from 'pinia'
import { createApp } from 'vue'
import App from './App.vue'
import { initAccessibility } from './composables/useAccessibility'
import { router } from './router'
import './styles/main.css'
import './styles/accessibility.css'

initAccessibility()

createApp(App).use(createPinia()).use(router).mount('#app')
