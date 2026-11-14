import type { Finding } from '../engine'

export type RedactionStyle = 'label' | 'block' | 'partial'

export const REDACTION_STYLES: { id: RedactionStyle; name: string; example: string }[] = [
  { id: 'label', name: 'Type label', example: '[EMAIL]' },
  { id: 'block', name: 'Solid block', example: '████████' },
  { id: 'partial', name: 'Keep last 4', example: '•••-•••-4567' },
]

/** The replacement text for one finding. */
export function maskFor(f: Finding, style: RedactionStyle): string {
  switch (style) {
    case 'label':
      return `[${f.type}]`
    case 'block':
      return '█'.repeat(Math.max(f.text.length, 4))
    case 'partial': {
      if (f.type === 'EMAIL') {
        const at = f.text.indexOf('@')
        return `${f.text[0]}${'•'.repeat(Math.max(at - 1, 1))}${f.text.slice(at)}`
      }
      // Keep the last four alphanumerics and the original separators.
      let keep = 4
      return [...f.text]
        .reverse()
        .map((ch) => {
          if (!/[A-Za-z0-9]/.test(ch)) return ch
          if (keep > 0) {
            keep--
            return ch
          }
          return '•'
        })
        .reverse()
        .join('')
    }
  }
}

/** Applies a redaction style to every finding. Findings must be sorted and non-overlapping. */
export function redact(text: string, findings: Finding[], style: RedactionStyle): string {
  let out = ''
  let cursor = 0
  for (const f of findings) {
    out += text.slice(cursor, f.start) + maskFor(f, style)
    cursor = f.end
  }
  return out + text.slice(cursor)
}

/** Splits text into plain and finding segments, for rendering. */
export type Segment = { kind: 'text'; text: string } | { kind: 'finding'; text: string; finding: Finding }

export function segment(text: string, findings: Finding[]): Segment[] {
  const parts: Segment[] = []
  let cursor = 0
  for (const f of findings) {
    if (f.start > cursor) parts.push({ kind: 'text', text: text.slice(cursor, f.start) })
    parts.push({ kind: 'finding', text: text.slice(f.start, f.end), finding: f })
    cursor = f.end
  }
  if (cursor < text.length) parts.push({ kind: 'text', text: text.slice(cursor) })
  return parts
}
