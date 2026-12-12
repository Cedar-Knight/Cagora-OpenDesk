import {createApp} from 'vue'
import App from './App.vue'
import './style.css'
if(!location.hash) location.replace('./landing.html')
else createApp(App).mount('#app')
