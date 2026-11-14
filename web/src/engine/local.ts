import { liveDetectors } from './registry'
import { resolveOverlaps } from './resolve'
import type { AnalysisResult, AnalyzeOptions, DetectionEngine, EngineHealth, RawMatch } from './types'

/** Runs every live detector in the browser. Nothing leaves the page. */
export class LocalEngine implements DetectionEngine {
  readonly id = 'local' as const
  readonly key = 'local'

  async analyze(text: string, options: AnalyzeOptions = {}): Promise<AnalysisResult> {
    const t0 = performance.now()
    const wanted = options.types ? new Set(options.types) : null
    const minConfidence = options.minConfidence ?? 0

    const raw: RawMatch[] = []
    for (const d of liveDetectors()) {
      if (wanted && !wanted.has(d.type)) continue
      raw.push(...d.detect!(text))
    }

    const findings = resolveOverlaps(raw.filter((m) => m.confidence >= minConfidence))
    const countsByType: AnalysisResult['stats']['countsByType'] = {}
    for (const f of findings) countsByType[f.type] = (countsByType[f.type] ?? 0) + 1

    return {
      findings,
      stats: { durationMs: performance.now() - t0, characters: text.length, countsByType },
      engine: this.id,
    }
  }

  async health(): Promise<EngineHealth> {
    const live = liveDetectors()
    return {
      ok: true,
      message: `Running in your browser with ${live.length} detectors`,
      liveTypes: live.map((d) => d.type),
    }
  }
}
