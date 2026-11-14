import { regexDetector } from './regex'

/**
 * North American (NANP) numbers: (555) 123-4567, 555.123.4567, +1 555-123-4567.
 * The lookarounds stop it matching a run of digits inside a longer number
 * such as a card or account number.
 *
 * TODO: international formats (E.164 for other country codes).
 */
const PHONE = /(?<![\d+])(?:\+?1[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4}(?![\d])/g

export const detectPhone = regexDetector('PHONE', 'phone-nanp-regex', PHONE, {
  confidence: 0.8,
  // A bare 10-digit run with no separators is often an ID, not a phone number.
  validate: (match) => (/[\s().-]/.test(match) ? true : 0.5),
})
