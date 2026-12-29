const MONEY =
  /(?:\$|USD|MXN|EUR|€)\s?\d[\d,]*(?:\.\d+)?|\b\d[\d,]*(?:\.\d+)?\s?(?:USD|MXN|dollars?|dólares|pesos)\b/gi

export function displayText(value: string): string {
  return value.replace(MONEY, '—')
}

export function safeImageSrc(src: string): string | null {
  const trimmed = src.trim()
  if (!trimmed) return null
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(trimmed)) return trimmed
  try {
    const url = new URL(trimmed)
    if (url.protocol === 'https:' || url.protocol === 'http:') return trimmed
  } catch {
    return null
  }
  return null
}
