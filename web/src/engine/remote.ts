import type { AnalysisResult, AnalyzeOptions, DetectionEngine, EngineHealth } from './types'

/**
 * Talks to a detection API that implements the contract in docs/API.md.
 * Use this when the logic moves server-side (for example a Python service
 * with an NER model for names).
 */
export class RemoteEngine implements DetectionEngine {
  readonly id = 'remote' as const
  private readonly baseUrl: string

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, '')
  }

  async analyze(text: string, options: AnalyzeOptions = {}): Promise<AnalysisResult> {
    const res = await fetch(`${this.baseUrl}/v1/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, ...options }),
    })
    if (!res.ok) {
      throw new Error(`The detection API returned ${res.status}. Check that it is running at ${this.baseUrl}.`)
    }
    return (await res.json()) as AnalysisResult
  }

  async health(): Promise<EngineHealth> {
    try {
      const res = await fetch(`${this.baseUrl}/v1/health`)
      if (!res.ok) return { ok: false, message: `API answered with status ${res.status}`, liveTypes: [] }
      return (await res.json()) as EngineHealth
    } catch {
      return { ok: false, message: `Can't reach ${this.baseUrl}`, liveTypes: [] }
    }
  }
}
