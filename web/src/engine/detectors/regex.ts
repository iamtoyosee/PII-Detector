import type { EntityType, RawMatch } from '../types'

/**
 * Turns a global regex into a detector function.
 * `validate` lets a detector reject pattern matches that fail a stronger check
 * (a checksum, a range check) and adjust confidence.
 */
export function regexDetector(
  type: EntityType,
  name: string,
  pattern: RegExp,
  options: {
    confidence: number
    validate?: (match: string) => boolean | number
  },
): (text: string) => RawMatch[] {
  if (!pattern.flags.includes('g')) {
    throw new Error(`${name}: pattern must use the global flag`)
  }

  return (text) => {
    const matches: RawMatch[] = []
    for (const m of text.matchAll(pattern)) {
      const value = m[0]
      let confidence = options.confidence
      if (options.validate) {
        const verdict = options.validate(value)
        if (verdict === false) continue
        if (typeof verdict === 'number') confidence = verdict
      }
      const start = m.index
      matches.push({ type, start, end: start + value.length, text: value, confidence, detector: name })
    }
    return matches
  }
}
