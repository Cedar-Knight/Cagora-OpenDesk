import { readdirSync,readFileSync,writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Keep dev HMR, and emit one classic script for previews opened from disk.
function localPreview(){
  let output
  return {
    name:'opendesk-local-preview',apply:'build',
    configResolved(config){output=resolve(config.root,config.build.outDir)},
    closeBundle(){
      const html=resolve(output,'index.html')
      const js=readdirSync(resolve(output,'assets')).find(s=>s.endsWith('.js'))
      if(!js)return
      writeFileSync(html,readFileSync(html,'utf8')
        .replace('type="module" crossorigin','defer')
        .replace('rel="stylesheet" crossorigin','rel="stylesheet"'))
    }
  }
}
export default defineConfig({
  root:'opendesk/dark',base:'./',plugins:[vue(),localPreview()],
  server:{port:5186,strictPort:true},
  build:{outDir:'dist',modulePreload:false,rollupOptions:{output:{format:'iife',inlineDynamicImports:true}}}
})
