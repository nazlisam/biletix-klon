export function generatePnr(seed: string): string {
  const raw = seed.replace(/[^A-Za-z0-9]/g, '').toUpperCase()
  if (!raw) return 'BTX-DEMO01'

  let hash = 2166136261
  for (let i = 0; i < raw.length; i++) {
    hash ^= raw.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }

  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  let n = Math.abs(hash)
  for (let i = 0; i < 6; i++) {
    code += alphabet[(n + i * 7) % alphabet.length]
    n = Math.floor(n / 3) + raw.charCodeAt(i % raw.length)
  }
  return `BTX-${code}`
}