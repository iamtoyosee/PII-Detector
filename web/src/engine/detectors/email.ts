import { regexDetector } from './regex'

/**
 * Common-case email pattern. Not RFC 5322 complete on purpose:
 * the full grammar allows quoted local parts and comments that almost never
 * appear in real documents and cause false positives.
 *
 * The lookbehind matters for speed: without it the engine retries the local
 * part from every character of a long run (a pasted base64 blob, a minified
 * log), which is quadratic and froze the tab for tens of seconds on 200k
 * characters. Each run is now scanned once. See the performance test.
 */
const EMAIL = /(?<![A-Za-z0-9._%+-])[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}(?![A-Za-z0-9-])/g

export const detectEmail = regexDetector('EMAIL', 'email-regex', EMAIL, { confidence: 0.95 })
