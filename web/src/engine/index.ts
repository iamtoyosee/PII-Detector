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
  return config.mode === 'remote' && config.apiUrl ? new RemoteEngine(config.apiUrl) : new LocalEngine()
}
