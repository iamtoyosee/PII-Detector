import { useMemo, useState } from 'react'
import type { Finding } from '../engine'
import { REDACTION_STYLES, redact, type RedactionStyle } from '../lib/redact'

interface RedactPanelProps {
  text: string
  findings: Finding[]
  style: RedactionStyle
  onStyleChange: (style: RedactionStyle) => void
  /**
   * False while a scan is running or after it failed. The findings may not
   * cover the current text then, so exporting could leak PII.
   */
  ready: boolean
  error: string | null
}

export function RedactPanel({ text, findings, style, onStyleChange, ready, error }: RedactPanelProps) {
  const output = useMemo(() => redact(text, findings, style), [text, findings, style])
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(output)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([output], { type: 'text/plain;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'redacted.txt'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex flex-col gap-7">
      <section>
        <h2 className="text-[28px] leading-[1.15] font-bold tracking-[-0.02em]">
          {error
            ? 'Scan failed'
            : !ready
              ? 'Scanning…'
              : findings.length === 0
                ? 'Nothing to redact'
                : `${findings.length} ${findings.length === 1 ? 'item' : 'items'} redacted`}
        </h2>
        <p className={`mt-2 text-[15px] leading-relaxed ${error ? 'text-danger' : 'text-ink-2'}`}>
          {error
            ? `${error} Copy and download stay off until a scan succeeds, so nothing leaves unredacted.`
            : 'Choose how redacted text should read when you copy or download it.'}
        </p>
      </section>

      <fieldset>
        <legend className="text-[15px] font-semibold">Replace with</legend>
        <div className="mt-2.5 flex flex-col gap-1.5">
          {REDACTION_STYLES.map((s) => (
            <label
              key={s.id}
              className={`flex cursor-pointer items-center gap-3 rounded-md border px-3 py-2.5 ${
                style === s.id ? 'border-ink bg-paper' : 'border-rule hover:border-ink-3'
              }`}
            >
              <input
                type="radio"
                name="redaction-style"
                value={s.id}
                checked={style === s.id}
                onChange={() => onStyleChange(s.id)}
                className="size-4 accent-ink"
              />
              <span className="flex-1 text-[15px]">{s.name}</span>
              <span className="font-mono text-[13px] text-ink-2">{s.example}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <section>
        <h3 className="text-[15px] font-semibold">Redacted text</h3>
        <pre className="mt-2.5 max-h-72 overflow-auto rounded-md border border-rule bg-paper p-3 font-mono text-[12.5px] leading-relaxed whitespace-pre-wrap break-words text-ink-2">
          {output || 'Your redacted text will appear here.'}
        </pre>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={copy}
            disabled={!output || !ready}
            className="rounded-md bg-action px-4 py-2 text-[15px] font-semibold text-white hover:bg-action-deep disabled:opacity-40"
          >
            {copied ? 'Copied' : 'Copy redacted text'}
          </button>
          <button
            type="button"
            onClick={download}
            disabled={!output || !ready}
            className="rounded-md border border-rule bg-paper px-4 py-2 text-[15px] font-semibold hover:border-ink-3 disabled:opacity-40"
          >
            Download .txt
          </button>
        </div>
      </section>
    </div>
  )
}
