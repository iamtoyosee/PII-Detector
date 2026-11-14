import type { Finding, RawMatch } from './types'

/**
 * Turns raw detector output into the final, non-overlapping list of findings.
 *
 * When two matches overlap, the one with higher confidence wins; ties go to
 * the longer match. The UI depends on findings being sorted and disjoint,
 * because it renders them as consecutive highlight spans.
 */
export function resolveOverlaps(matches: RawMatch[]): Finding[] {
  const ranked = [...matches].sort(
    (a, b) => b.confidence - a.confidence || b.end - b.start - (a.end - a.start) || a.start - b.start,
  )

  const kept: RawMatch[] = []
  for (const m of ranked) {
    if (m.end <= m.start) continue
    const clashes = kept.some((k) => m.start < k.end && k.start < m.end)
    if (!clashes) kept.push(m)
  }

  return kept
    .sort((a, b) => a.start - b.start)
    .map((m, i) => ({
      type: m.type,
      start: m.start,
      end: m.end,
      text: m.text,
      confidence: m.confidence,
      detector: typeof m.detector === 'string' ? m.detector : 'unknown',
      id: `${m.type}-${m.start}-${i}`,
    }))
}
