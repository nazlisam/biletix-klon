// "Nerede kullandım" haritası: bileşen, store, composable ve middleware kullanımlarını koddan çıkarır
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, extname, join } from 'node:path'
const walk = (d) => existsSync(d) ? readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]) : []
const files = ['app.vue', ...['pages', 'layouts', 'components', 'composables', 'stores', 'middleware', 'plugins'].flatMap(walk)]
const src = files.map((f) => [f, readFileSync(f, 'utf8')])
let out = '# Kullanım haritası (npm run harita)\n'
const groups = [['Atomlar', 'components/atoms'], ['Moleküller', 'components/molecules'], ['Organizmalar', 'components/organisms'],
  ['Layoutlar', 'layouts'], ['Store’lar', 'stores'], ['Composable’lar', 'composables'], ['Middleware', 'middleware']]
for (const [title, dir] of groups) {
  out += `\n## ${title}\n\n| Ad | Kullanıldığı dosyalar |\n|---|---|\n`
  for (const file of walk(dir)) {
    const name = basename(file, extname(file))
    const pascal = name[0].toUpperCase() + name.slice(1)
    const re = dir === 'stores' ? new RegExp(`\\buse${pascal}Store\\b`)
      : dir === 'middleware' ? new RegExp(`middleware:[^\\n]*['"]${name}['"]`)
      : dir === 'layouts' ? new RegExp(`layout:\\s*['"]${name}['"]`)
      : dir === 'composables' ? new RegExp(`\\b(${[...readFileSync(file, 'utf8').matchAll(/export function (\w+)/g)].map((m) => m[1]).join('|') || name})\\b`)
      : new RegExp(`<${name}\\b`)
    const used = src.filter(([f, s]) => f !== file && re.test(s)).map(([f]) => f)
    out += `| ${name} | ${used.join('<br>') || (name === 'default' ? 'layout belirtmeyen sayfalar' : '— (henüz kullanılmıyor)')} |\n`
  }
}
writeFileSync('KULLANIM-HARITASI.md', out)
