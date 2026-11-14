import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { createEngine, DETECTOR_BY_TYPE, type EntityType } from '../engine'
import { REDACTION_STYLES } from './redact'
import { DEFAULTS, SettingsContext, STORAGE_KEY, type Settings } from './settingsContext'

function load(): Settings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULTS
    const saved = JSON.parse(raw) as Partial<Settings> | null
    // Saved data may be from an older version or edited by hand. Keep only valid fields.
    const engine = saved?.engine
    return {
      engine: {
        mode: engine?.mode === 'remote' ? 'remote' : 'local',
        apiUrl: typeof engine?.apiUrl === 'string' ? engine.apiUrl : DEFAULTS.engine.apiUrl,
      },
      redactionStyle: REDACTION_STYLES.some((s) => s.id === saved?.redactionStyle)
        ? saved!.redactionStyle!
        : DEFAULTS.redactionStyle,
      disabledTypes: Array.isArray(saved?.disabledTypes)
        ? saved.disabledTypes.filter((t): t is EntityType => typeof t === 'string' && t in DETECTOR_BY_TYPE)
        : DEFAULTS.disabledTypes,
    }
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
