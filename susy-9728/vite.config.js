import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  base: './',
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5180,
  },
  build: {
    cssCodeSplit: false,
    modulePreload: false,
    rollupOptions: {
      output: {
        // 打包后由 scripts/inline-dist.mjs 把 JS/CSS 内联进 index.html，
        // 这样直接双击 index.html（file://）也能打开，不受 ES module 跨域限制
        inlineDynamicImports: true,
      },
    },
  },
})
