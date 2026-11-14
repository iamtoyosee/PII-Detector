import { DETECTOR_BY_TYPE } from './registry'
import { resolveOverlaps } from './resolve'
import type { AnalysisResult, AnalyzeOptions, DetectionEngine, EngineHealth, RawMatch } from './types'

const TIMEOUT_MS = 15_000

/**
 * Talks to a detection API that implements the contract in docs/API.md.
 * Use this when the logic moves server-side (for example a Python service
 * with an NER model for names).
 *
 * The response is not trusted: findings with an unknown type or bad offsets
 * are dropped, and the rest go through the same overlap resolution as local
 * findings, so the UI always gets a sorted, non-overlapping list.
 */
export class RemoteEngine implements DetectionEngine {
  readonly id = 'remote' as const
  readonly key: string
  private readonly baseUrl: string

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.trim().replace(/\/+$/, '')
    this.key = `remote:${this.baseUrl}`
  }

  async analyze(text: string, options: AnalyzeOptions = {}): Promise<AnalysisResult> {
    if (!this.baseUrl) throw new Error('No API address is set. Add one on the Engine page.')

    let res: Response
    try {
      res = await fetch(`${this.baseUrl}/v1/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, ...options }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
    } catch (err) {
      const timedOut = err instanceof DOMException && err.name === 'TimeoutError'
      throw new Error(
        timedOut
          ? `The detection API didn't answer within ${TIMEOUT_MS / 1000} seconds.`
          : `Can't reach the detection API at ${this.baseUrl}.`,
      )
    }
    if (!res.ok) {
      throw new Error(`The detection API returned ${res.status}. Check that it is running at ${this.baseUrl}.`)
    }

    const body = (await res.json().catch(() => null)) as Partial<AnalysisResult> | null
    if (!body || !Array.isArray(body.findings)) {
      throw new Error('The detection API sent a response without a findings list. See docs/API.md.')
    }

    const findings = resolveOverlaps(body.findings.filter((f) => isValidMatch(f, text)))
    const countsByType: AnalysisResult['stats']['countsByType'] = {}
    for (const f of findings) countsByType[f.type] = (countsByType[f.type] ?? 0) + 1

    return {
      findings,
      stats: {
        durationMs: typeof body.stats?.durationMs === 'number' ? body.stats.durationMs : 0,
        characters: text.length,
        countsByType,
      },
      engine: this.id,
    }
  }

  async health(): Promise<EngineHealth> {
    if (!this.baseUrl) return { ok: false, message: 'No API address set', liveTypes: [] }
    try {
      const res = await fetch(`${this.baseUrl}/v1/health`, { signal: AbortSignal.timeout(5_000) })
      if (!res.ok) return { ok: false, message: `API answered with status ${res.status}`, liveTypes: [] }
      const body = (await res.json()) as Partial<EngineHealth>
      return {
        ok: body.ok !== false,
        message: typeof body.message === 'string' ? body.message : 'API is up',
        liveTypes: Array.isArray(body.liveTypes) ? body.liveTypes.filter((t) => t in DETECTOR_BY_TYPE) : [],
      }
    } catch {
      return { ok: false, message: `Can't reach ${this.baseUrl}`, liveTypes: [] }
    }
  }
}

function isValidMatch(f: unknown, text: string): f is RawMatch {
  if (!f || typeof f !== 'object') return false
  const m = f as Record<string, unknown>
  return (
    typeof m.type === 'string' &&
    m.type in DETECTOR_BY_TYPE &&
    Number.isInteger(m.start) &&
    Number.isInteger(m.end) &&
    (m.start as number) >= 0 &&
    (m.end as number) <= text.length &&
    (m.start as number) < (m.end as number) &&
    typeof m.confidence === 'number' &&
    m.text === text.slice(m.start as number, m.end as number)
  )
}
