import { createApp } from 'vue';
import { createPinia } from 'pinia';
import router from './router';
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';
import * as ElementPlusIconsVue from '@element-plus/icons-vue';
import './style.css';
import App from './App.vue';
import { useUserStore } from './stores/user';

const app = createApp(App);

//Register the Element Plus icon
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(`ElIcon${key}`, component);
}

//Initialize plugins
const pinia = createPinia();

app.use(pinia);
window.addEventListener('cagora-session-expired', () => {
  useUserStore(pinia).user = null;
});
app.use(router);
app.use(ElementPlus);

app.mount('#app');
