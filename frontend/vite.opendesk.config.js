import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  root: 'opendesk',
  plugins: [vue()],
  server: {
    port: 8082,
    strictPort: true,
    proxy: { '/api': 'http://127.0.0.1:8787' },
  },
  build: { outDir: '../dist-opendesk', emptyOutDir: true },
})
