/**
 * Detection engine contract.
 *
 * This file is the boundary between the UI and the detection logic.
 * The UI only ever talks to a `DetectionEngine`; it never calls a regex
 * directly. That means the logic can live in the browser (`LocalEngine`)
 * or behind an HTTP API (`RemoteEngine`) without the UI changing.
 *
 * The same shapes are documented for the HTTP API in docs/API.md.
 * Keep the two in sync.
 */

/** Every kind of PII the product knows about, live or planned. */
export type EntityType =
  | 'EMAIL'
  | 'PHONE'
  | 'SSN'
  | 'CREDIT_CARD'
  | 'IP_ADDRESS'
  | 'DATE_OF_BIRTH'
  | 'STREET_ADDRESS'
  | 'PERSON_NAME'
  | 'IBAN'
  | 'PASSPORT'
  | 'API_KEY'

/** A single piece of PII found in the input. Offsets are UTF-16 code units, `end` exclusive. */
export interface Finding {
  /** Stable within one analysis; used for selection in the UI. */
  id: string
  type: EntityType
  start: number
  end: number
  /** The matched text, equal to `input.slice(start, end)`. */
  text: string
  /** 0 to 1. Pattern-only matches should score lower than validated ones (e.g. Luhn-checked cards). */
  confidence: number
  /** Name of the detector that produced this finding, for debugging. */
  detector: string
}

/** What a detector returns before the engine assigns ids and resolves overlaps. */
export type RawMatch = Omit<Finding, 'id'>

export type DetectorStatus = 'live' | 'planned'

export interface Detector {
  type: EntityType
  /** Human name, shown in the UI. */
  label: string
  /** One sentence on what it catches. */
  description: string
  status: DetectorStatus
  /** How a match is confirmed beyond the pattern, e.g. "Luhn checksum". */
  validation?: string
  /** Strings this detector must catch. Used by the Detectors page and the tests. */
  examples: string[]
  /** Planned detectors leave this undefined. */
  detect?: (text: string) => RawMatch[]
}

export interface AnalyzeOptions {
  /** Restrict detection to these types. Omit to run every live detector. */
  types?: EntityType[]
  /** Drop findings below this confidence. Defaults to 0. */
  minConfidence?: number
}

export interface AnalysisResult {
  findings: Finding[]
  stats: {
    durationMs: number
    characters: number
    countsByType: Partial<Record<EntityType, number>>
  }
  /** Which engine produced the result, e.g. "local" or "remote". */
  engine: string
}

export interface EngineHealth {
  ok: boolean
  /** Short human-readable status, e.g. "Local engine, 2 detectors live". */
  message: string
  liveTypes: EntityType[]
}

export interface DetectionEngine {
  readonly id: 'local' | 'remote'
  /** Changes whenever results from this engine stop being comparable, e.g. a new API address. */
  readonly key: string
  analyze(text: string, options?: AnalyzeOptions): Promise<AnalysisResult>
  health(): Promise<EngineHealth>
}
