import { useState } from 'react'
import { RemoteEngine } from '../engine/remote'
import type { EngineHealth } from '../engine'
import { useSettings } from '../lib/settingsContext'

const API_DOC_URL = 'https://github.com/iamtoyosee/pii-detector/blob/main/docs/API.md'

const REQUEST = `POST /v1/analyze
{
  "text": "Email jo@acme.com",
  "types": ["EMAIL", "PHONE"],
  "minConfidence": 0.5
}`

const RESPONSE = `200 OK
{
  "findings": [{
    "id": "EMAIL-6-0", "type": "EMAIL",
    "start": 6, "end": 17, "text": "jo@acme.com",
    "confidence": 0.95, "detector": "email-regex"
  }],
  "stats": {
    "durationMs": 1.8, "characters": 17,
    "countsByType": { "EMAIL": 1 }
  },
  "engine": "remote"
}`

export function EnginePage() {
  const { settings, update } = useSettings()
  const [url, setUrl] = useState(settings.engine.apiUrl)
  const [checking, setChecking] = useState(false)
  const [health, setHealth] = useState<EngineHealth | null>(null)

  async function testConnection() {
    setChecking(true)
    setHealth(await new RemoteEngine(url).health())
    setChecking(false)
  }

  const mode = settings.engine.mode

  return (
    <div className="mx-auto max-w-[880px]">
      <h1 className="text-[40px] leading-[1.1] font-bold tracking-[-0.025em] sm:text-[48px]">Where detection runs</h1>
      <p className="mt-3 max-w-[62ch] text-[17px] leading-relaxed text-ink-2">
        The interface works the same either way. Run detectors in the browser, or send text to a detection
        API you host when you need models that can't run client-side.
      </p>

      <fieldset className="mt-8 grid gap-3 sm:grid-cols-2">
        <legend className="sr-only">Engine</legend>
        <ModeCard
          checked={mode === 'local'}
          onSelect={() => update({ engine: { ...settings.engine, mode: 'local' } })}
          title="In your browser"
          body="Fastest, and text never leaves this tab. Uses the TypeScript detectors in web/src/engine."
        />
        <ModeCard
          checked={mode === 'remote'}
          onSelect={() => update({ engine: { mode: 'remote', apiUrl: url } })}
          title="Your detection API"
          body="Sends text to the server below. Use it for name detection with an NER model, or to share one engine across apps."
        />
      </fieldset>

      <section className="mt-8 rounded-md border border-rule bg-paper p-6">
        <label htmlFor="api-url" className="text-[15px] font-semibold">
          API address
        </label>
        <p className="mt-1 text-[14px] text-ink-3">
          Also settable at build time with <code className="font-mono text-[13px]">VITE_DETECTOR_API_URL</code>.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <input
            id="api-url"
            type="url"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value)
              setHealth(null)
            }}
            onBlur={() => update({ engine: { ...settings.engine, apiUrl: url } })}
            className="min-w-0 flex-1 rounded-md border border-rule bg-paper px-3 py-2 font-mono text-[14px] hover:border-ink-3"
            placeholder="http://localhost:8000"
          />
          <button
            type="button"
            onClick={testConnection}
            disabled={!url || checking}
            className="rounded-md border border-rule bg-paper px-4 py-2 text-[15px] font-semibold hover:border-ink-3 disabled:opacity-40"
          >
            {checking ? 'Testing…' : 'Test connection'}
          </button>
        </div>
        {health && (
          <p role="status" className={`mt-3 text-[14px] font-medium ${health.ok ? 'text-ok' : 'text-danger'}`}>
            {health.ok
              ? `Connected. ${health.message}.`
              : `${health.message}. Start the API, check the address, and make sure it allows requests from this origin (CORS).`}
          </p>
        )}
      </section>

      <section className="mt-12">
        <h2 className="text-[24px] font-bold tracking-[-0.015em]">API contract</h2>
        <p className="mt-2 max-w-[62ch] text-[15px] leading-relaxed text-ink-2">
          Any server that answers these two routes works with this app. Offsets are UTF-16 code units, the same
          as JavaScript string indexes. A health check lives at <code className="font-mono text-[13.5px]">GET /v1/health</code>.{' '}
          <a href={API_DOC_URL} className="font-medium text-action underline underline-offset-2 hover:text-action-deep">
            Full contract
          </a>
        </p>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          <CodeBlock title="Request" code={REQUEST} />
          <CodeBlock title="Response" code={RESPONSE} />
        </div>
      </section>
    </div>
  )
}

function ModeCard(props: { checked: boolean; onSelect: () => void; title: string; body: string }) {
  return (
    <label
      className={`flex cursor-pointer gap-3 rounded-md border p-5 ${
        props.checked ? 'border-ink bg-paper shadow-[inset_0_0_0_1px_var(--color-ink)]' : 'border-rule hover:border-ink-3'
      }`}
    >
      <input type="radio" name="engine-mode" checked={props.checked} onChange={props.onSelect} className="mt-1 size-4 accent-ink" />
      <span>
        <span className="block text-[17px] font-semibold">{props.title}</span>
        <span className="mt-1 block text-[14.5px] leading-relaxed text-ink-2">{props.body}</span>
      </span>
    </label>
  )
}

function CodeBlock({ title, code }: { title: string; code: string }) {
  return (
    <figure className="overflow-hidden rounded-md bg-ink">
      <figcaption className="border-b border-white/10 px-4 py-2 text-[13px] font-medium text-paper/60">{title}</figcaption>
      <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-relaxed text-paper/90">{code}</pre>
    </figure>
  )
}
