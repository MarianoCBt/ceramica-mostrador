import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import catalogo from './scripts/vite-plugin-catalogo.mjs'

// Rutas relativas en build: funciona publicado en una subcarpeta (GitHub Pages).
// El plugin `catalogo` agrega /api/catalogo/* solo en `npm run dev`.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? './' : '/',
  plugins: [react(), tailwindcss(), catalogo()],
  server: {
    // Que regenerar el catálogo no provoque recargas de la página
    watch: { ignored: ['**/public/catalogo.json', '**/public/cambios.json', '**/public/revisado.json', '**/scripts/cache-productos.json'] },
  },
}))
