export function parsePlanText(text: string): unknown {
  const extracted = extractPlanObject(text)
  return JSON.parse(extracted) as unknown
}

export function extractPlanObject(text: string): string {
  let source = text.replace(/^\uFEFF/, '').trim()
  if (!source) throw new Error('empty')

  const fenced = source.match(/```(?:json|JSON)?\s*([\s\S]*?)```/)
  if (fenced?.[1]) source = fenced[1].trim()

  const start = source.indexOf('{')
  if (start < 0) throw new Error('missing')

  let depth = 0
  let inString = false
  let escape = false
  for (let i = start; i < source.length; i += 1) {
    const ch = source[i]
    if (inString) {
      if (escape) escape = false
      else if (ch === '\\') escape = true
      else if (ch === '"') inString = false
      continue
    }
    if (ch === '"') inString = true
    else if (ch === '{') depth += 1
    else if (ch === '}') {
      depth -= 1
      if (depth === 0) return source.slice(start, i + 1)
    }
  }
  throw new Error('unclosed')
}
