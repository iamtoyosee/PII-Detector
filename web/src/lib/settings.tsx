import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { createEngine } from '../engine'
import { DEFAULTS, SettingsContext, STORAGE_KEY, type Settings } from './settingsContext'

function load(): Settings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULTS
    const saved = JSON.parse(raw) as Partial<Settings>
    return { ...DEFAULTS, ...saved, engine: { ...DEFAULTS.engine, ...saved.engine } }
  } catch {
    return DEFAULTS
  }
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(load)

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        // Storage can be unavailable (private mode). Settings still work for this visit.
      }
      return next
    })
  }, [])

  // Rebuild the engine only when where it runs changes, not on every settings edit.
  const { mode, apiUrl } = settings.engine
  const engine = useMemo(() => createEngine({ mode, apiUrl }), [mode, apiUrl])

  const value = useMemo(() => ({ settings, update, engine }), [settings, update, engine])
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}
