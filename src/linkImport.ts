const IMPORT_PREFIX = 'import='

let pendingImportPayload: string | null = null

export function takeImportPayload(): string | null {
  const fromHash = readImportHash()
  if (fromHash) {
    pendingImportPayload = fromHash
    clearImportHash()
  }
  return pendingImportPayload
}

export function finishImportPayload(): void {
  pendingImportPayload = null
}

export function readImportHash(hash = window.location.hash): string | null {
  const raw = hash.startsWith('#') ? hash.slice(1) : hash
  if (!raw.startsWith(IMPORT_PREFIX)) return null
  const value = raw.slice(IMPORT_PREFIX.length)
  if (!value) return null
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export function clearImportHash(): void {
  const next = `${window.location.pathname}${window.location.search}`
  window.history.replaceState(null, '', next || '/')
}

export async function decodeImportPayload(payload: string): Promise<string> {
  const trimmed = payload.trim()
  const gzipPrefixed = trimmed.startsWith('gz.')
  const encoded = gzipPrefixed ? trimmed.slice(3) : trimmed
  const bytes = fromBase64Url(encoded)
  const looksGzip = bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b
  if (gzipPrefixed || looksGzip) return gunzipToText(bytes)
  return new TextDecoder().decode(bytes)
}

function fromBase64Url(input: string): Uint8Array {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/').replace(/\s+/g, '')
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
  return bytes
}

async function gunzipToText(bytes: Uint8Array): Promise<string> {
  if (typeof DecompressionStream === 'undefined') throw new Error('gzip')
  const copy = new Uint8Array(bytes.byteLength)
  copy.set(bytes)
  const stream = new Blob([copy]).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Response(stream).text()
}
