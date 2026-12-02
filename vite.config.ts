import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * Inlines the IIFE JS+CSS bundle directly into index.html so the site never
 * hits a blank page from missing assets/ or file:// CORS restrictions.
 */
function inlineSingleScriptPlugin(): Plugin {
  return {
    name: 'inline-single-script',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const bundle = ctx.bundle
        if (!bundle) return html

        const entryKey = Object.keys(bundle).find(
          (k) => bundle[k].type === 'chunk' && bundle[k].isEntry
        )
        if (!entryKey) return html

        const entryChunk = bundle[entryKey]
        if (entryChunk.type !== 'chunk') return html

        const safeCode = entryChunk.code.replace(/<\/script/gi, '<\\/script')
        delete bundle[entryKey]

        return html
          .replace(/<script\s+type="module"[^>]*><\/script>\s*/i, '')
          .replace(/(<link\s+rel="stylesheet"\s+)crossorigin\s+/gi, '$1')
          .replace(/<\/body>/i, () => `<script>${safeCode}</script>\n  </body>`)
      },
    },
  }
}

export default defineConfig({
  root: 'src',
  publicDir: '../public',
  base: './',
  plugins: [react(), tailwindcss(), inlineSingleScriptPlugin()],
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
