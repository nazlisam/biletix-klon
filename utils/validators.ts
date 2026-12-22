// Form doğrulama kuralları. Bir kural: hata mesajı (string) ya da geçerliyse true döner.
export type Rule<V = unknown> = (value: V) => string | true

export const required = (msg = 'Bu alan zorunludur'): Rule<unknown> => (v) =>
  (typeof v === 'string' ? v.trim() !== '' : v !== null && v !== undefined && v !== false) || msg

export const email = (msg = 'Geçerli bir e-posta girin'): Rule<string> => (v) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || msg

export const minLength = (n: number, msg?: string): Rule<string> => (v) =>
  v.length >= n || (msg ?? `En az ${n} karakter olmalı`)

export const phoneTR = (msg = 'Geçerli bir telefon girin (05xx xxx xx xx)'): Rule<string> => (v) =>
  /^(\+90|0)?5\d{9}$/.test(v.replace(/\s/g, '')) || msg

export const mustBeTrue = (msg = 'Devam etmek için onaylamalısınız'): Rule<boolean> => (v) => v === true || msg

export const luhnCard = (msg = 'Geçerli bir kart numarası girin'): Rule<string> => (v) => {
  const digits = v.replace(/\s/g, '')
  if (!/^\d{13,19}$/.test(digits)) return msg
  let sum = 0
  let alt = false
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i])
    if (alt) { d *= 2; if (d > 9) d -= 9 }
    sum += d
    alt = !alt
  }
  return sum % 10 === 0 || msg
}

export const cardExpiry = (msg = 'Son kullanma tarihi AA/YY olmalı'): Rule<string> => (v) => {
  const m = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(v)
  if (!m) return msg
  const end = new Date(2000 + Number(m[2]), Number(m[1]), 1)
  return end.getTime() > Date.now() || 'Kartın süresi dolmuş'
}

export const cvc = (msg = 'CVC 3 veya 4 haneli olmalı'): Rule<string> => (v) => /^\d{3,4}$/.test(v) || msg
