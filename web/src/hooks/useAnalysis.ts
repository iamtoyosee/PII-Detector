import { useEffect, useState } from 'react'
import type { AnalysisResult, AnalyzeOptions, DetectionEngine } from '../engine'

export interface AnalysisState {
  status: 'idle' | 'running' | 'done' | 'error'
  /** The latest result. While a new run is in flight this is the previous one. */
  result: AnalysisResult | null
  error: string | null
}

/**
 * Re-analyzes the text as it changes. Local runs are debounced lightly;
 * remote runs wait longer so typing doesn't flood the API.
 * Each result is tagged with the input it came from, so a slow response for
 * old text can never overwrite a newer one.
 */
export function useAnalysis(engine: DetectionEngine, text: string, options: AnalyzeOptions): AnalysisState {
  const optionsKey = JSON.stringify(options)
  const key = text ? `${engine.key}\u0000${optionsKey}\u0000${text}` : ''
  const [settled, setSettled] = useState<{ key: string; result: AnalysisResult | null; error: string | null }>({
    key: '',
    result: null,
    error: null,
  })

  useEffect(() => {
    if (!text) return
    let current = true
    const timer = setTimeout(
      async () => {
        try {
          const result = await engine.analyze(text, JSON.parse(optionsKey) as AnalyzeOptions)
          if (current) setSettled({ key, result, error: null })
        } catch (err) {
          if (current) {
            const error = err instanceof Error ? err.message : 'Analysis failed'
            setSettled((s) => ({ key, result: s.result, error }))
          }
        }
      },
      engine.id === 'remote' ? 350 : 80,
    )
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [engine, text, optionsKey, key])

  if (!text) return { status: 'idle', result: null, error: null }
  if (settled.key !== key) return { status: 'running', result: settled.result, error: null }
  return { status: settled.error ? 'error' : 'done', result: settled.result, error: settled.error }
}
