import type { EntityType } from '../engine'
import { ENTITY_COLOR } from '../lib/entityStyle'

export function Swatch({ type, muted = false }: { type: EntityType; muted?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block h-3 w-4 shrink-0 rounded-[2px] ${muted ? 'opacity-35' : ''}`}
      style={{ background: ENTITY_COLOR[type] }}
    />
  )
}
