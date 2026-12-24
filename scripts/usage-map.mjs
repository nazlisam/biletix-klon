// "Nerede kullandım" haritası (npm run harita → KULLANIM-HARITASI.md)
// Bileşenler import YOLUNA göre (takma adlı importlar dahil) ve yalnızca <template> içindeki etiketlere göre aranır;
// böylece `Omit<CartItem, ...>` gibi tip ifadeleri yanlış eşleşmez.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, extname, join } from 'node:path'

const walk = (d) => existsSync(d) ? readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]) : []
const files = [...['app.vue', 'error.vue'].filter(existsSync), ...['pages', 'layouts', 'components', 'composables', 'stores', 'middleware', 'plugins'].flatMap(walk)]
  .filter((f) => /\.(vue|ts)$/.test(f))
const src = new Map(files.map((f) => [f, readFileSync(f, 'utf8')]))
const template = (s) => { const a = s.indexOf('<template'); const b = s.lastIndexOf('</template>'); return a >= 0 && b > a ? s.slice(a, b) : '' }
const layer = (f) => (/^components\/(atoms|molecules|organisms)\//.exec(f)?.[1]) ?? f.split('/')[0].replace('.vue', '')
const short = (f) => (layer(f) === 'pages' ? f.replace(/^pages\//, '').replace(/\.vue$/, '') + ' (sayfa)' : basename(f).replace(/\.(vue|ts)$/, ''))
const users = (test, self) => files.filter((f) => f !== self && test(src.get(f), f))
const cell = (arr) => arr.length ? arr.map(short).join('<br>') : '— **(henüz kullanılmıyor)**'

const out = []
const unused = []
out.push('# Kullanım haritası (npm run harita)\n')
out.push('> Otomatik üretilir. Videoda önce parçanın **tanımını**, sonra **kullanıldığı yerleri** gösterin (VS Code: Shift+F12 → Find All References).\n')
const slot = out.length; out.push('') // uyarılar sonra buraya

// ---- bileşenler
for (const [title, dir] of [['Atomlar', 'atoms'], ['Moleküller', 'molecules'], ['Organizmalar', 'organisms']]) {
  out.push(`\n## ${title}\n\n| Ad | Kullanıldığı yerler |\n|---|---|`)
  for (const file of files.filter((f) => f.startsWith(`components/${dir}/`))) {
    const name = basename(file, '.vue')
    const importRe = new RegExp(`from ['"][^'"]*/${name}\\.vue['"]`)
    const tagRe = new RegExp(`<${name}[\\s/>]`)
    const u = users((s) => importRe.test(s) || tagRe.test(template(s)), file)
    if (!u.length) unused.push(`${dir === 'molecules' ? 'molecule' : dir === 'atoms' ? 'atom' : 'organism'} **${name}**`)
    out.push(`| ${name} | ${cell(u)} |`)
  }
}

// ---- layoutlar
out.push('\n## Layout\'lar (template)\n\n| Ad | Kullanan sayfalar |\n|---|---|')
const pages = files.filter((f) => f.startsWith('pages/'))
const layoutOf = (f) => /layout:\s*['"](\w+)['"]/.exec(src.get(f))?.[1] ?? 'default'
for (const file of files.filter((f) => f.startsWith('layouts/'))) {
  const name = basename(file, '.vue')
  const u = pages.filter((p) => layoutOf(p) === name)
  if (!u.length) unused.push(`layout **${name}**`)
  out.push(`| ${name} | ${name === 'default' ? '(layout belirtmeyen sayfalar) ' : ''}${cell(u)} |`)
}

// ---- store'lar
out.push('\n## Pinia store\'ları\n\n| Ad | Kullanıldığı yerler |\n|---|---|')
for (const file of files.filter((f) => f.startsWith('stores/'))) {
  const name = basename(file, '.ts')
  const fn = `use${name[0].toUpperCase()}${name.slice(1)}Store`
  const u = users((s) => new RegExp(`\\b${fn}\\s*\\(`).test(s), file)
  if (!u.length) unused.push(`store **${name}**`)
  out.push(`| ${name} (\`${fn}\`) | ${cell(u)} |`)
}

// ---- composable'lar
out.push('\n## Composable\'lar\n\n| Ad | Kullanıldığı yerler |\n|---|---|')
for (const file of files.filter((f) => f.startsWith('composables/'))) {
  for (const fn of [...src.get(file).matchAll(/export (?:async )?function (use\w+)/g)].map((m) => m[1])) {
    const u = users((s) => new RegExp(`\\b${fn}\\s*\\(`).test(s), file)
    if (!u.length) unused.push(`composable **${fn}**`)
    out.push(`| ${fn} | ${cell(u)} |`)
  }
}

// ---- middleware (definePageMeta içindeki diziler okunur)
out.push('\n## Route middleware\'leri\n\n| Ad | Uygulandığı sayfalar |\n|---|---|')
const mwOf = (s) => [...s.matchAll(/middleware:\s*(\[[^\]]*\]|['"][^'"]*['"])/g)].flatMap((m) => [...m[1].matchAll(/['"]([\w-]+)['"]/g)].map((x) => x[1]))
for (const file of files.filter((f) => f.startsWith('middleware/'))) {
  const name = basename(file, '.ts')
  const u = pages.filter((p) => mwOf(src.get(p)).includes(name))
  if (!u.length) unused.push(`middleware **${name}**`)
  out.push(`| ${name} | ${cell(u)} |`)
}

// ---- sayfa → neleri birleştiriyor (video için)
out.push('\n## Sayfa → kullandığı parçalar\n\n| Sayfa | Layout | Middleware | Organizma / Molekül / Atom | Store / Composable |\n|---|---|---|---|---|')
const comps = files.filter((f) => f.startsWith('components/')).map((f) => ({ name: basename(f, '.vue'), f }))
for (const p of pages) {
  const s = src.get(p); const t = template(s)
  const used = comps.filter((c) => new RegExp(`<${c.name}[\\s/>]`).test(t) || new RegExp(`from ['"][^'"]*/${c.name}\\.vue['"]`).test(s))
  const g = (l) => used.filter((c) => c.f.includes(`/${l}/`)).map((c) => c.name)
  const stores = [...new Set([...s.matchAll(/\b(use\w+Store)\s*\(/g)].map((m) => m[1]))]
  const comp = [...new Set([...s.matchAll(/\b(use[A-Z]\w*)\s*\(/g)].map((m) => m[1]))].filter((n) => !/Store$|^use(Route|Router|Fetch|AsyncData|SeoMeta|RuntimeConfig|Head|NuxtApp|State)$/.test(n))
  out.push(`| ${short(p).replace(' (sayfa)', '')} | ${layoutOf(p)} | ${mwOf(s).join(', ') || '—'} | ${[...g('organisms'), ...g('molecules'), ...g('atoms')].join(', ') || '—'} | ${[...stores, ...comp].join(', ') || '—'} |`)
}

out[slot] = unused.length
  ? `## ⚠ Kullanılmayanlar (${unused.length})\nHocanın "bunu nerede kullandın?" sorusuna cevabı olmayanlar. Ya bir sayfada kullanın ya da silin (silerseniz asgari sayıları kontrol edin):\n${unused.map((u) => `- ${u}`).join('\n')}\n`
  : '## ✓ Kullanılmayan parça yok\n'
writeFileSync('KULLANIM-HARITASI.md', out.join('\n') + '\n')
console.log(`KULLANIM-HARITASI.md üretildi — ${files.length} dosya tarandı, kullanılmayan: ${unused.length}`)
