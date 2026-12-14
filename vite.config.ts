import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './', // działa na GitHub Pages niezależnie od nazwy repozytorium
  plugins: [react(), tailwindcss()],
})
