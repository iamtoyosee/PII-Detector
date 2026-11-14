import { Link } from 'react-router-dom'
import { DETECTORS, DETECTOR_BY_TYPE, liveDetectors, type AnalysisResult, type EntityType, type Finding } from '../engine'
import { Swatch } from './Swatch'

interface FindingsPanelProps {
  result: AnalysisResult | null
  findings: Finding[]
  hasText: boolean
  disabledTypes: EntityType[]
  onToggleType: (type: EntityType) => void
  selectedId: string | null
  onSelect: (finding: Finding) => void
}

const nf = new Intl.NumberFormat('en-US')

export function FindingsPanel({
  result,
  findings,
  hasText,
  disabledTypes,
  onToggleType,
  selectedId,
  onSelect,
}: FindingsPanelProps) {
  const live = liveDetectors()
  const planned = DETECTORS.filter((d) => d.status === 'planned')
  const counts = result?.stats.countsByType ?? {}

  const groups = live
    .map((d) => ({ detector: d, items: findings.filter((f) => f.type === d.type) }))
    .filter((g) => g.items.length > 0)

  return (
    <div className="flex flex-col gap-7">
      <section aria-live="polite">
        <h2 className="text-[28px] leading-[1.15] font-bold tracking-[-0.02em]">
          {!hasText
            ? 'Nothing to scan yet'
            : findings.length === 0
              ? 'No personal information found'
              : `${findings.length} ${findings.length === 1 ? 'item' : 'items'} of personal information`}
        </h2>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-2">
          {!hasText
            ? 'Paste text into the page, open a file, or load a sample.'
            : result
              ? `Scanned ${nf.format(result.stats.characters)} characters in ${formatMs(result.stats.durationMs)}.`
              : 'Scanning…'}
        </p>
      </section>

      <section>
        <h3 className="text-[15px] font-semibold">Look for</h3>
        <ul className="mt-2.5 flex flex-col">
          {live.map((d) => {
            const on = !disabledTypes.includes(d.type)
            return (
              <li key={d.type}>
                <label className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 -mx-2 hover:bg-desk-deep/60">
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() => onToggleType(d.type)}
                    className="size-4 accent-ink"
                  />
                  <Swatch type={d.type} muted={!on} />
                  <span className={`flex-1 text-[15px] ${on ? '' : 'text-ink-3 line-through'}`}>{d.label}</span>
                  <span className="text-[14px] tabular-nums text-ink-2">{on ? (counts[d.type] ?? 0) : 'off'}</span>
                </label>
              </li>
            )
          })}
        </ul>
        {planned.length > 0 && (
          <p className="mt-3 text-[14px] leading-relaxed text-ink-3">
            {planned.length} more types are on the roadmap, starting with {DETECTOR_BY_TYPE[planned[0].type].label.toLowerCase()}s.{' '}
            <Link to="/detectors" className="font-medium text-action underline underline-offset-2 hover:text-action-deep">
              See detectors
            </Link>
          </p>
        )}
      </section>

      {groups.length > 0 && (
        <section>
          <h3 className="text-[15px] font-semibold">Found in this text</h3>
          <div className="mt-2.5 flex flex-col gap-5">
            {groups.map(({ detector, items }) => (
              <div key={detector.type}>
                <p className="flex items-center gap-2 text-[13px] font-medium text-ink-3">
                  <Swatch type={detector.type} />
                  {detector.label}
                </p>
                <ul className="mt-1.5 flex flex-col">
                  {items.map((f) => (
                    <li key={f.id}>
                      <button
                        type="button"
                        onClick={() => onSelect(f)}
                        aria-pressed={f.id === selectedId}
                        className={`-mx-2 flex w-[calc(100%+1rem)] items-baseline gap-3 rounded-md px-2 py-1.5 text-left ${
                          f.id === selectedId ? 'bg-ink text-paper' : 'hover:bg-desk-deep/60'
                        }`}
                      >
                        <span className="min-w-0 flex-1 truncate font-mono text-[13.5px]">{f.text}</span>
                        <span
                          className={`text-[12.5px] tabular-nums ${f.id === selectedId ? 'text-paper/70' : 'text-ink-3'}`}
                          title="Detector confidence"
                        >
                          {Math.round(f.confidence * 100)}%
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function formatMs(ms: number) {
  if (ms < 1) return 'under 1 ms'
  return `${ms < 10 ? ms.toFixed(1) : Math.round(ms)} ms`
}
