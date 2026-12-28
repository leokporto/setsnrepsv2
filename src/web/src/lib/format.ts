import type { Field } from './sets.ts'

export function parseField(field: Field, raw: string): number | undefined {
  const text = raw.trim()
  if (!text) return undefined
  if (field === 'duration') return parseDuration(text)
  const n = Number(text.replace(',', '.'))
  if (!Number.isFinite(n) || n < 0) return undefined
  return field === 'reps' ? Math.trunc(n) : n
}

/** "130" e "1:30" viram 90 s; o teclado numérico do iPhone não tem dois-pontos. */
export function parseDuration(text: string): number | undefined {
  const digits = text.replace(/\D/g, '')
  if (!digits) return undefined
  const n = Number(digits.slice(-6))
  return Math.floor(n / 10000) * 3600 + (Math.floor(n / 100) % 100) * 60 + (n % 100)
}

export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor(seconds / 60) % 60
  const s = String(seconds % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`
}

export function formatField(field: Field, value: number | undefined, locale: string): string {
  if (value === undefined) return ''
  if (field === 'duration') return formatDuration(value)
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 2, useGrouping: false }).format(value)
}
