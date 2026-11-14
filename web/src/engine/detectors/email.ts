import { regexDetector } from './regex'

/**
 * Common-case email pattern. Not RFC 5322 complete on purpose:
 * the full grammar allows quoted local parts and comments that almost never
 * appear in real documents and cause false positives.
 */
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}/g

export const detectEmail = regexDetector('EMAIL', 'email-regex', EMAIL, { confidence: 0.95 })
