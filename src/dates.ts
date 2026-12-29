export function isoDate(d = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function parseIso(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, (m ?? 1) - 1, d ?? 1)
}

export function addDays(iso: string, days: number): string {
  const d = parseIso(iso)
  d.setDate(d.getDate() + days)
  return isoDate(d)
}

export function lastNDates(n: number, end = isoDate()): string[] {
  const out: string[] = []
  for (let i = n - 1; i >= 0; i -= 1) out.push(addDays(end, -i))
  return out
}

export function startOfWeek(iso: string): string {
  const d = parseIso(iso)
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  return isoDate(d)
}

export function weekDates(iso = isoDate()): string[] {
  const start = startOfWeek(iso)
  return Array.from({ length: 7 }, (_, i) => addDays(start, i))
}

export function monthMatrix(year: number, monthIndex: number): (string | null)[] {
  const first = new Date(year, monthIndex, 1)
  const startPad = (first.getDay() + 6) % 7
  const days = new Date(year, monthIndex + 1, 0).getDate()
  const cells: (string | null)[] = []
  for (let i = 0; i < startPad; i += 1) cells.push(null)
  for (let d = 1; d <= days; d += 1) {
    cells.push(isoDate(new Date(year, monthIndex, d)))
  }
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

export function greetingPeriod(now = new Date()): 'morning' | 'afternoon' | 'evening' {
  const h = now.getHours()
  if (h < 12) return 'morning'
  if (h < 18) return 'afternoon'
  return 'evening'
}

export function firstName(owner: string): string {
  const trimmed = owner.trim()
  if (!trimmed) return ''
  return trimmed.split(/\s+/)[0] ?? trimmed
}

export function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`
}

export function weekdayShort(iso: string, lang: 'en' | 'es'): string {
  const d = parseIso(iso)
  return d.toLocaleDateString(lang === 'es' ? 'es-MX' : 'en-US', { weekday: 'short' })
}

export function formatLongDate(iso: string, lang: 'en' | 'es'): string {
  return parseIso(iso).toLocaleDateString(lang === 'es' ? 'es-MX' : 'en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}

export function weeksOfYear(year: number): { index: number; start: string }[] {
  const weeks: { index: number; start: string }[] = []
  let cursor = startOfWeek(`${year}-01-04`)
  if (parseIso(cursor).getFullYear() > year) cursor = addDays(cursor, -7)
  for (let i = 0; i < 53; i += 1) {
    const start = addDays(cursor, i * 7)
    const end = addDays(start, 6)
    if (parseIso(start).getFullYear() > year && parseIso(end).getFullYear() > year) break
    weeks.push({ index: weeks.length + 1, start })
  }
  return weeks
}
