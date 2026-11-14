import { useImperativeHandle, useMemo, useRef, useState, type CSSProperties, type Ref } from 'react'
import type { Finding } from '../engine'
import { ENTITY_COLOR } from '../lib/entityStyle'
import { segment } from '../lib/redact'

export type SheetMode = 'highlight' | 'redact'

export interface SheetHandle {
  /** Scrolls to a finding and selects its text in the editor. */
  reveal: (finding: Finding) => void
}

interface SheetProps {
  ref?: Ref<SheetHandle>
  text: string
  onChange: (text: string) => void
  findings: Finding[]
  selectedId: string | null
  mode: SheetMode
  onFile: (file: File) => void
}

/**
 * The document editor. A transparent textarea sits on top of a backdrop that
 * draws the same text with highlights, so typing feels native while the
 * highlights stay aligned. The backdrop is in normal flow and sets the height,
 * so the sheet grows with its content instead of scrolling inside itself.
 */
export function Sheet({ ref, text, onChange, findings, selectedId, mode, onFile }: SheetProps) {
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const backdropRef = useRef<HTMLDivElement>(null)
  const [dragging, setDragging] = useState(false)

  const segments = useMemo(() => segment(text, findings), [text, findings])
  // Order of each mark, used to stagger the redaction animation.
  const order = useMemo(() => new Map(findings.map((f, i) => [f.id, i])), [findings])

  useImperativeHandle(ref, () => ({
    reveal(finding) {
      const mark = backdropRef.current?.querySelector<HTMLElement>(`[data-finding-id="${CSS.escape(finding.id)}"]`)
      mark?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
      const input = inputRef.current
      if (input && mode === 'highlight') {
        input.focus({ preventScroll: true })
        input.setSelectionRange(finding.start, finding.end)
      }
    },
  }))

  return (
    <div
      data-mode={mode}
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes('Files')) {
          e.preventDefault()
          setDragging(true)
        }
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
        const file = e.dataTransfer.files[0]
        if (file) onFile(file)
      }}
      className={`relative rounded-[3px] bg-paper shadow-[0_1px_0_var(--color-desk-deep),0_12px_32px_-18px_rgba(24,32,46,0.35)] ${
        dragging ? 'outline-2 outline-offset-4 outline-dashed outline-action' : ''
      }`}
    >
      {/* Backdrop: renders the visible text and the highlights. */}
      <div ref={backdropRef} aria-hidden="true" className="sheet-text min-h-[58vh] text-ink">
        {segments.map((s, i) =>
          s.kind === 'text' ? (
            <span key={i}>{s.text}</span>
          ) : (
            <mark
              key={s.finding.id}
              data-finding-id={s.finding.id}
              data-selected={s.finding.id === selectedId}
              className="pii-mark"
              style={{ '--hl': ENTITY_COLOR[s.finding.type], '--i': order.get(s.finding.id) ?? 0 } as CSSProperties}
            >
              {s.text}
            </mark>
          ),
        )}
        {/* Keeps a trailing newline from collapsing, so the caret has a line to sit on. */}
        <span>{'​'}</span>
      </div>

      <textarea
        ref={inputRef}
        value={text}
        onChange={(e) => onChange(e.target.value)}
        readOnly={mode === 'redact'}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        aria-label="Text to scan for personal information"
        placeholder="Paste an email thread, a log file, a support ticket or a prompt. Highlights appear as you type."
        className={`sheet-text sheet-input absolute inset-0 h-full w-full overflow-hidden placeholder:text-ink-3 ${
          mode === 'redact' ? 'cursor-default' : ''
        }`}
      />

      {dragging && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center rounded-[3px] bg-paper/85 text-[15px] font-medium text-action">
          Drop to load this file
        </div>
      )}
    </div>
  )
}
