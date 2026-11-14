import { afterEach, describe, expect, it, vi } from 'vitest'
import { RemoteEngine } from './remote'

function respondWith(body: unknown, status = 200) {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(body), { status })))
}

afterEach(() => vi.unstubAllGlobals())

describe('RemoteEngine', () => {
  const text = 'Mail jo@acme.com now'

  it('drops invalid findings and resolves overlaps from the server', async () => {
    respondWith({
      findings: [
        { id: 'x"', type: 'EMAIL', start: 5, end: 16, text: 'jo@acme.com', confidence: 0.9, detector: 'api' },
        { id: 'dup', type: 'EMAIL', start: 8, end: 16, text: 'acme.com', confidence: 0.4, detector: 'api' },
        { id: 'bad-offsets', type: 'EMAIL', start: 0, end: 4, text: 'nope', confidence: 1, detector: 'api' },
        { id: 'bad-type', type: 'SHOE_SIZE', start: 0, end: 4, text: 'Mail', confidence: 1, detector: 'api' },
      ],
      stats: { durationMs: 3 },
    })
    const result = await new RemoteEngine('http://api.test').analyze(text)
    expect(result.findings).toHaveLength(1)
    expect(result.findings[0]).toMatchObject({ type: 'EMAIL', start: 5, end: 16 })
    expect(result.findings[0].id).not.toContain('"')
    expect(result.stats.countsByType).toEqual({ EMAIL: 1 })
  })

  it('explains HTTP errors', async () => {
    respondWith({ error: 'boom' }, 500)
    await expect(new RemoteEngine('http://api.test').analyze(text)).rejects.toThrow('returned 500')
  })

  it('rejects responses without a findings list', async () => {
    respondWith({ results: [] })
    await expect(new RemoteEngine('http://api.test').analyze(text)).rejects.toThrow('findings list')
  })

  it('asks for an address instead of silently running locally', async () => {
    await expect(new RemoteEngine('  ').analyze(text)).rejects.toThrow('No API address')
  })

  it('keys results by address', () => {
    expect(new RemoteEngine('http://a.test/').key).not.toBe(new RemoteEngine('http://b.test').key)
  })
})
