// Tarih/saat biçimlendirme. Saat dilimi sabit (İstanbul) → SSR/istemci hidrasyon uyuşmazlığı olmaz.
const TZ = 'Europe/Istanbul'

function valid(iso: string | undefined): iso is string {
  return !!iso && !Number.isNaN(new Date(iso).getTime())
}

export function formatDate(iso: string | undefined): string {
  if (!valid(iso)) return ''
  return new Date(iso).toLocaleDateString('tr-TR', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric', timeZone: TZ })
}

export function formatTime(iso: string | undefined): string {
  if (!valid(iso)) return ''
  return new Date(iso).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', timeZone: TZ })
}

export function formatDateTime(iso: string | undefined): string {
  return valid(iso) ? `${formatDate(iso)} · ${formatTime(iso)}` : ''
}
