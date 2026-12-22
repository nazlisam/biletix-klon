import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

// Bileşen birim testleri (Nuxt'tan bağımsız, hızlı). Çalıştır: npm run test
export default defineConfig({
  plugins: [vue()],
  resolve: { alias: { '~': fileURLToPath(new URL('./', import.meta.url)) } },
  define: { 'import.meta.client': true, 'import.meta.server': false },
  test: { environment: 'happy-dom', include: ['tests/**/*.test.ts'], setupFiles: ['tests/setup.ts'] }
})
