import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * Converts Vite's module script & crossorigin attributes into classic deferred
 * script tags so the built index.html opens directly via file:// without CORS errors.
 */
function classicFileScriptPlugin(): Plugin {
  return {
    name: 'classic-file-script',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        return html
          .replace(/<script\s+type="module"\s+crossorigin\s+src="([^"]+)"><\/script>/g, '<script defer src="$1"></script>')
          .replace(/<script\s+type="module"\s+src="([^"]+)"><\/script>/g, '<script defer src="$1"></script>')
          .replace(/(<link\s+rel="stylesheet"\s+)crossorigin\s+/g, '$1')
      },
    },
  }
}

export default defineConfig({
  root: 'src',
  publicDir: '../public',
  base: './',
  plugins: [react(), tailwindcss(), classicFileScriptPlugin()],
  build: {
    outDir: '../',
    emptyOutDir: false,
    rollupOptions: {
      output: {
        format: 'iife',
        inlineDynamicImports: true,
        entryFileNames: 'assets/app.js',
        assetFileNames: 'assets/[name][extname]',
      },
    },
  },
})
