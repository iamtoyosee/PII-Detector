import { createContext, useContext } from 'react'
import type { DetectionEngine, EngineConfig, EntityType } from '../engine'
import type { RedactionStyle } from './redact'

/**
 * App-wide settings. Saved to localStorage so they survive a reload.
 * The text you analyze is never saved.
 */
export interface Settings {
  engine: EngineConfig
  redactionStyle: RedactionStyle
  /** Types the user switched off in the filter. */
  disabledTypes: EntityType[]
}

export const STORAGE_KEY = 'pii-detector:settings:v1'

export const DEFAULTS: Settings = {
  engine: { mode: 'local', apiUrl: import.meta.env.VITE_DETECTOR_API_URL ?? 'http://localhost:8000' },
  redactionStyle: 'label',
  disabledTypes: [],
}

export interface SettingsContextValue {
  settings: Settings
  update: (patch: Partial<Settings>) => void
  engine: DetectionEngine
}

export const SettingsContext = createContext<SettingsContextValue | null>(null)

export function useSettings() {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider')
  return ctx
}
