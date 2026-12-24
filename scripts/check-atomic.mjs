// Atomic Design bağımlılık yönü denetimi. Çalıştır: npm run check:atomic
// Kurallar:
//  - atom:     başka bileşen, store, composable veya API çağrısı içermez
//  - molecule: yalnızca atom ve diğer molecule'leri import eder; organism/store/API yok
//  - organism: atom, molecule ve diğer organism'leri import edebilir; page import etmez
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const LAYERS = ['atoms', 'molecules', 'organisms']
const ALLOWED = { atoms: [], molecules: ['atoms', 'molecules'], organisms: ['atoms', 'molecules', 'organisms'] }
const FORBIDDEN = {
  atoms: [/use[A-Z]\w*Store\s*\(/, /\buseFetch\b/, /\buseAsyncData\b/, /\$fetch\b/, /from ['"]pinia['"]/, /from ['"]firebase/],
  molecules: [/use[A-Z]\w*Store\s*\(/, /\buseFetch\b/, /\buseAsyncData\b/, /\$fetch\b/, /from ['"]pinia['"]/, /from ['"]firebase/],
  organisms: [/from ['"]firebase/, /\$fetch\b/]
}

let errors = 0
let total = 0
for (const layer of LAYERS) {
  const dir = join(root, 'components', layer)
  if (!existsSync(dir)) continue
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.vue'))) {
    total++
    const src = readFileSync(join(dir, file), 'utf-8')
    const fail = (msg) => { errors++; console.error(`✗ ${layer}/${file}: ${msg}`) }

    for (const m of src.matchAll(/import\s+[^'"]*from\s+['"]([^'"]+)['"]/g)) {
      const path = m[1]
      const comp = /components\/(atoms|molecules|organisms)\//.exec(path)
      if (comp && !ALLOWED[layer].includes(comp[1])) fail(`${layer} içinde ${comp[1]} import edilemez (${path})`)
      if (/\/pages\//.test(path) || /\/layouts\//.test(path)) fail(`page/layout import edilemez (${path})`)
      if (layer !== 'organisms' && /\/stores\//.test(path)) fail(`store import edilemez (${path})`)
      if (layer === 'atoms' && /\.vue$/.test(path)) fail(`atom başka bileşen import edemez (${path})`)
    }
    for (const re of FORBIDDEN[layer]) if (re.test(src)) fail(`yasak kullanım: ${re}`)
    if (/defineComponent|export default\s*{/.test(src) && /props:\s*{/.test(src)) fail('Options API kullanılmaz')
    if (!/<script setup lang="ts">/.test(src)) fail('<script setup lang="ts"> zorunlu')
    if (/\bany\b/.test(src.replace(/<style[\s\S]*?<\/style>/g, '').replace(/['"`][^'"`\n]*['"`]/g, ''))) fail('açık `any` kullanımı')
  }
}
console.log(errors ? `\n${errors} ihlal` : `✓ ${total} bileşen kurallara uygun`)
process.exit(errors ? 1 : 0)
