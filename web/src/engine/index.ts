import { LocalEngine } from './local'
import { RemoteEngine } from './remote'
import type { DetectionEngine } from './types'

export * from './types'
export { DETECTORS, DETECTOR_BY_TYPE, liveDetectors } from './registry'

export interface EngineConfig {
  mode: 'local' | 'remote'
  apiUrl: string
}

export function createEngine(config: EngineConfig): DetectionEngine {
  // Remote mode with no address still returns a RemoteEngine, so the UI reports
  // the missing address instead of quietly running locally.
  return config.mode === 'remote' ? new RemoteEngine(config.apiUrl) : new LocalEngine()
}
