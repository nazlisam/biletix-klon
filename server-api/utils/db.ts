import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const dataDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'data')
const cache = new Map<string, unknown>()

export function loadJson<T>(name: string): T {
  if (!cache.has(name)) {
    cache.set(name, JSON.parse(readFileSync(join(dataDir, `${name}.json`), 'utf-8')))
  }
  return cache.get(name) as T
}
