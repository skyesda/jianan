import {defineConfig} from 'vite'
import vue from '@vitejs/plugin-vue'
import {viteSingleFile} from 'vite-plugin-singlefile'
export default defineConfig(({mode})=>({
  base:'./',plugins:[vue(),...(mode==='web'?[]:[viteSingleFile()])],
  build:mode==='web'?{outDir:'web',assetsInlineLimit:0}:{assetsInlineLimit:30000000,chunkSizeWarningLimit:30000},
  server:{host:'127.0.0.1',port:5223}
}))
