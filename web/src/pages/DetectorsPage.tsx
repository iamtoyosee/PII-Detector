import { DETECTORS, type Detector } from '../engine'
import { ENTITY_COLOR } from '../lib/entityStyle'
import { Swatch } from '../components/Swatch'

export function DetectorsPage() {
  const live = DETECTORS.filter((d) => d.status === 'live')
  const nextUp = DETECTORS.find((d) => d.status === 'planned')

  return (
    <div className="mx-auto max-w-[880px]">
      <h1 className="text-[40px] leading-[1.1] font-bold tracking-[-0.025em] sm:text-[48px]">
        {live.length} of {DETECTORS.length} detectors live
      </h1>
      <p className="mt-3 max-w-[62ch] text-[17px] leading-relaxed text-ink-2">
        Each detector finds one kind of personal information. Live detectors run on every scan. Planned
        ones are listed in the order they will be built.
      </p>

      {/* One cell per detector, filled with its highlighter color once it ships. */}
      <div className="mt-6 flex gap-1" role="img" aria-label={`${live.length} of ${DETECTORS.length} detectors live`}>
        {DETECTORS.map((d) => (
          <span
            key={d.type}
            title={`${d.label}: ${d.status}`}
            className="h-3 flex-1 rounded-[2px] border"
            style={
              d.status === 'live'
                ? { background: ENTITY_COLOR[d.type], borderColor: ENTITY_COLOR[d.type] }
                : { borderColor: 'var(--color-rule)', borderStyle: d === nextUp ? 'solid' : 'dashed' }
            }
          />
        ))}
      </div>

      <ul className="mt-10 divide-y divide-rule border-y border-rule">
        {DETECTORS.map((d) => (
          <DetectorRow key={d.type} detector={d} isNext={d === nextUp} />
        ))}
      </ul>

      <section className="mt-12 rounded-md border border-rule bg-paper p-6">
        <h2 className="text-[20px] font-bold tracking-[-0.01em]">Shipping a detector</h2>
        <ol className="mt-3 flex list-decimal flex-col gap-2 pl-5 text-[15px] leading-relaxed text-ink-2">
          <li>
            Add <code className="font-mono text-[13.5px] text-ink">web/src/engine/detectors/&lt;name&gt;.ts</code> with a
            function that returns matches for one type.
          </li>
          <li>
            In <code className="font-mono text-[13.5px] text-ink">registry.ts</code>, attach it as <code className="font-mono text-[13.5px] text-ink">detect</code> and set its status to live.
          </li>
          <li>
            Run <code className="font-mono text-[13.5px] text-ink">npm test</code>. Every example on this page becomes a test case.
          </li>
        </ol>
      </section>
    </div>
  )
}

function DetectorRow({ detector: d, isNext }: { detector: Detector; isNext: boolean }) {
  const caught = d.detect
    ? new Set(d.examples.filter((ex) => d.detect!(ex).some((m) => m.text === ex)))
    : null

  return (
    <li className="grid gap-x-6 gap-y-3 py-6 sm:grid-cols-[220px_minmax(0,1fr)]">
      <div className="flex items-start gap-3">
        <span className="mt-1.5">
          <Swatch type={d.type} muted={d.status !== 'live'} />
        </span>
        <div>
          <h2 className="text-[17px] font-semibold">{d.label}</h2>
          <p
            className={`mt-1 text-[13.5px] font-medium ${
              d.status === 'live' ? 'text-ok' : isNext ? 'text-action' : 'text-ink-3'
            }`}
          >
            {d.status === 'live' ? 'Live' : isNext ? 'Next up' : 'Planned'}
          </p>
        </div>
      </div>

      <div>
        <p className="text-[15px] leading-relaxed text-ink-2">{d.description}</p>
        {d.validation && (
          <p className="mt-1 text-[14px] leading-relaxed text-ink-3">Checked by: {d.validation}</p>
        )}
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Examples">
          {d.examples.map((ex) => {
            const hit = caught?.has(ex)
            return (
              <li
                key={ex}
                className="rounded-[3px] px-2 py-1 font-mono text-[13px]"
                style={{ background: hit ? ENTITY_COLOR[d.type] : 'var(--color-desk-deep)' }}
                title={caught ? (hit ? 'Detected' : 'Missed') : 'Not detected yet'}
              >
                {ex}
                {caught && !hit && <span className="ml-1.5 text-danger">missed</span>}
              </li>
            )
          })}
        </ul>
      </div>
    </li>
  )
}
