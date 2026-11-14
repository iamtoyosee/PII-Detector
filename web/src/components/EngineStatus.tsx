import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { EngineHealth } from '../engine'
import { useSettings } from '../lib/settingsContext'

/** Small indicator of where detection runs. Links to the engine settings. */
export function EngineStatus() {
  const { engine } = useSettings()
  const [health, setHealth] = useState<EngineHealth | null>(null)

  useEffect(() => {
    let live = true
    engine.health().then((h) => live && setHealth(h))
    return () => {
      live = false
    }
  }, [engine])

  const ok = health?.ok ?? true
  const label = engine.id === 'local' ? 'In-browser engine' : ok ? 'API engine' : 'API offline'

  return (
    <Link
      to="/engine"
      title={health?.message}
      className="inline-flex items-center gap-2 rounded-full border border-rule bg-paper/70 px-3 py-1.5 text-[13px] font-medium text-ink-2 hover:border-ink-3 hover:text-ink"
    >
      <span
        className={`size-2 rounded-full ${ok ? 'bg-ok' : 'bg-danger'}`}
        aria-hidden="true"
      />
      {label}
    </Link>
  )
}
