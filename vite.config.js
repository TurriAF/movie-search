import { defineConfig } from 'vite'

export default defineConfig({
  // GitHub Pages sirve el proyecto en /movie-search/
  base: '/movie-search/',
  test: {
    environment: 'jsdom',
  },
})
