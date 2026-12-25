import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Builds the single file you drop on a website: dist/instant-quote.js (Vue included).
export default defineConfig({
  plugins: [vue()],
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    lib: { entry: 'src/index.js', formats: ['iife'], name: 'InstantQuote', fileName: () => 'instant-quote.js' },
  },
})
