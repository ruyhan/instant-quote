import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Builds the demo page into docs/, which GitHub Pages serves.
export default defineConfig({
  base: './',
  plugins: [vue({ template: { compilerOptions: { isCustomElement: (tag) => tag === 'instant-quote' } } })],
  build: { outDir: '../docs', emptyOutDir: true },
})
