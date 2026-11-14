import { describe, expect, it } from 'vitest'
import { DETECTORS, liveDetectors } from './registry'
import { LocalEngine } from './local'
import { resolveOverlaps } from './resolve'

describe('registry', () => {
  it('has one entry per entity type', () => {
    const types = DETECTORS.map((d) => d.type)
    expect(new Set(types).size).toBe(types.length)
  })

  for (const d of liveDetectors()) {
    for (const example of d.examples) {
      it(`${d.type} catches "${example}"`, () => {
        const found = d.detect!(`before ${example} after`)
        expect(found.map((m) => m.text)).toContain(example)
      })
    }
  }
})

describe('email', () => {
  const detect = DETECTORS.find((d) => d.type === 'EMAIL')!.detect!

  it('ignores things that only look like emails', () => {
    expect(detect('meet @ noon, user@localhost, a@b.c')).toHaveLength(0)
  })
})

describe('phone', () => {
  const detect = DETECTORS.find((d) => d.type === 'PHONE')!.detect!

  it('does not match digits inside card numbers or SSNs', () => {
    expect(detect('4111 1111 1111 1111 and 123-45-6789')).toHaveLength(0)
  })

  it('scores a bare digit run lower than a formatted number', () => {
    const [bare] = detect('5551234567')
    const [formatted] = detect('555-123-4567')
    expect(bare.confidence).toBeLessThan(formatted.confidence)
  })
})

describe('resolveOverlaps', () => {
  it('keeps the higher-confidence match and sorts by position', () => {
    const out = resolveOverlaps([
      { type: 'PHONE', start: 10, end: 20, text: '', confidence: 0.5, detector: 'a' },
      { type: 'SSN', start: 12, end: 18, text: '', confidence: 0.9, detector: 'b' },
      { type: 'EMAIL', start: 0, end: 5, text: '', confidence: 0.9, detector: 'c' },
    ])
    expect(out.map((f) => f.type)).toEqual(['EMAIL', 'SSN'])
  })
})

describe('LocalEngine', () => {
  it('reports counts and respects the type filter', async () => {
    const engine = new LocalEngine()
    const text = 'Email a.b@example.com or call (555) 123-4567.'
    const all = await engine.analyze(text)
    expect(all.stats.countsByType).toEqual({ EMAIL: 1, PHONE: 1 })

    const onlyEmail = await engine.analyze(text, { types: ['EMAIL'] })
    expect(onlyEmail.findings.map((f) => f.type)).toEqual(['EMAIL'])
  })
})

describe('performance', () => {
  // Large pastes run on the main thread on every edit, so detectors must stay
  // linear. A quadratic pattern took over 40 seconds on these inputs.
  const inputs = {
    'one long word': 'a'.repeat(200_000),
    'one long number': '1'.repeat(200_000),
    'dotted run': 'a.'.repeat(100_000),
    'domain-like run': 'a@b' + '.c'.repeat(100_000) + '1',
  }

  for (const [name, text] of Object.entries(inputs)) {
    it(`scans a 200k-character ${name} quickly`, async () => {
      const t0 = performance.now()
      await new LocalEngine().analyze(text)
      expect(performance.now() - t0).toBeLessThan(500)
    })
  }
})
