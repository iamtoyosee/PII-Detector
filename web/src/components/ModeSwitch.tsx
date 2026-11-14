import type { SheetMode } from './Sheet'

const MODES: { id: SheetMode; label: string }[] = [
  { id: 'highlight', label: 'Highlight' },
  { id: 'redact', label: 'Redact' },
]

export function ModeSwitch({ mode, onChange }: { mode: SheetMode; onChange: (m: SheetMode) => void }) {
  return (
    <div role="radiogroup" aria-label="View" className="inline-flex rounded-lg bg-desk-deep p-1">
      {MODES.map((m) => (
        <button
          key={m.id}
          type="button"
          role="radio"
          aria-checked={mode === m.id}
          onClick={() => onChange(m.id)}
          className={`rounded-md px-4 py-1.5 text-[15px] font-semibold transition-colors ${
            mode === m.id ? 'bg-ink text-paper shadow-sm' : 'text-ink-2 hover:text-ink'
          }`}
        >
          {m.label}
        </button>
      ))}
    </div>
  )
}
