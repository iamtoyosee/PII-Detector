import { useMemo, useRef, useState } from 'react'
import { FindingsPanel } from '../components/FindingsPanel'
import { ModeSwitch } from '../components/ModeSwitch'
import { RedactPanel } from '../components/RedactPanel'
import { Sheet, type SheetHandle, type SheetMode } from '../components/Sheet'
import { liveDetectors, type EntityType, type Finding } from '../engine'
import { useAnalysis } from '../hooks/useAnalysis'
import { SAMPLES } from '../lib/samples'
import { useSettings } from '../lib/settingsContext'

const MAX_FILE_BYTES = 2 * 1024 * 1024
const nf = new Intl.NumberFormat('en-US')

export function AnalyzePage() {
  const { settings, update, engine } = useSettings()
  const [text, setText] = useState(SAMPLES[0].text)
  const [mode, setMode] = useState<SheetMode>('highlight')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const sheetRef = useRef<SheetHandle>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const types = useMemo(
    () => liveDetectors().map((d) => d.type).filter((t) => !settings.disabledTypes.includes(t)),
    [settings.disabledTypes],
  )
  const analysis = useAnalysis(engine, text, { types })

  // A result can briefly lag the text while typing. Only keep findings that
  // still line up with the current text so highlights never land in the wrong place.
  const findings = useMemo(
    () => (analysis.result?.findings ?? []).filter((f) => text.slice(f.start, f.end) === f.text),
    [analysis.result, text],
  )

  function toggleType(type: EntityType) {
    const off = settings.disabledTypes
    update({ disabledTypes: off.includes(type) ? off.filter((t) => t !== type) : [...off, type] })
  }

  function select(f: Finding) {
    setSelectedId(f.id)
    sheetRef.current?.reveal(f)
  }

  async function loadFile(file: File) {
    setFileError(null)
    if (file.size > MAX_FILE_BYTES) {
      setFileError(`${file.name} is larger than 2 MB. Split it into smaller files and scan them one at a time.`)
      return
    }
    const content = await file.text()
    if (content.includes('\u0000')) {
      setFileError(`${file.name} looks like a binary file. Open a plain text file such as .txt, .csv, .log or .json.`)
      return
    }
    setText(content)
    setMode('highlight')
  }

  const lines = text ? text.split('\n').length : 0

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-10">
      <div className="min-w-0">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="sample">
            Load a sample
          </label>
          <select
            id="sample"
            value=""
            onChange={(e) => {
              const sample = SAMPLES.find((s) => s.id === e.target.value)
              if (sample) {
                setText(sample.text)
                setSelectedId(null)
              }
            }}
            className="rounded-md border border-rule bg-paper py-2 pr-8 pl-3 text-[15px] font-medium hover:border-ink-3"
          >
            <option value="" disabled>
              Load a sample
            </option>
            {SAMPLES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="rounded-md border border-rule bg-paper px-3 py-2 text-[15px] font-medium hover:border-ink-3"
          >
            Open file
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md,.csv,.tsv,.log,.json,.xml,.yaml,.yml,.env,text/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) loadFile(file)
              e.target.value = ''
            }}
          />

          <button
            type="button"
            onClick={() => {
              setText('')
              setSelectedId(null)
              setMode('highlight')
            }}
            disabled={!text}
            className="rounded-md px-3 py-2 text-[15px] font-medium text-ink-2 hover:text-ink disabled:opacity-40"
          >
            Clear
          </button>

          <div className="ml-auto">
            <ModeSwitch mode={mode} onChange={setMode} />
          </div>
        </div>

        {fileError && (
          <p role="alert" className="mb-4 rounded-md border border-danger/30 bg-danger/5 px-3 py-2 text-[14px] text-danger">
            {fileError}
          </p>
        )}

        <Sheet
          ref={sheetRef}
          text={text}
          onChange={(t) => {
            setText(t)
            setSelectedId(null)
          }}
          findings={findings}
          selectedId={selectedId}
          mode={mode}
          onFile={loadFile}
        />

        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] text-ink-3">
          <span className="tabular-nums">
            {nf.format(lines)} {lines === 1 ? 'line' : 'lines'}, {nf.format(text.length)} characters
          </span>
          {mode === 'redact' && <span>Switch to Highlight to edit the text.</span>}
          {mode === 'highlight' && <span>Drop a text file on the page to open it.</span>}
          {analysis.status === 'error' && (
            <span role="alert" className="font-medium text-danger">
              {analysis.error}
            </span>
          )}
        </div>
      </div>

      <aside aria-label={mode === 'highlight' ? 'Findings' : 'Redaction'} className="lg:sticky lg:top-6 lg:self-start">
        {mode === 'highlight' ? (
          <FindingsPanel
            result={analysis.result}
            findings={findings}
            hasText={text.length > 0}
            disabledTypes={settings.disabledTypes}
            onToggleType={toggleType}
            selectedId={selectedId}
            onSelect={select}
          />
        ) : (
          <RedactPanel
            text={text}
            findings={findings}
            style={settings.redactionStyle}
            onStyleChange={(redactionStyle) => update({ redactionStyle })}
            ready={analysis.status === 'done' || analysis.status === 'idle'}
            error={analysis.status === 'error' ? analysis.error : null}
          />
        )}
      </aside>
    </div>
  )
}
