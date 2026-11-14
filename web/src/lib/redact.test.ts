import { describe, expect, it } from 'vitest'
import type { Finding } from '../engine'
import { maskFor, redact } from './redact'

const f = (type: Finding['type'], text: string, start: number): Finding => ({
  id: `${type}-${start}`,
  type,
  text,
  start,
  end: start + text.length,
  confidence: 1,
  detector: 'test',
})

describe('redact', () => {
  const text = 'Mail jo@acme.com or 555-123-4567'
  const findings = [f('EMAIL', 'jo@acme.com', 5), f('PHONE', '555-123-4567', 20)]

  it('replaces with type labels', () => {
    expect(redact(text, findings, 'label')).toBe('Mail [EMAIL] or [PHONE]')
  })

  it('keeps the last four digits and separators', () => {
    expect(maskFor(findings[1], 'partial')).toBe('•••-•••-4567')
  })

  it('keeps the email domain', () => {
    expect(maskFor(findings[0], 'partial')).toBe('j•@acme.com')
  })
})
