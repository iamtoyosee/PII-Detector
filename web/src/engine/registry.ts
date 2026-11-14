import { detectEmail } from './detectors/email'
import { detectPhone } from './detectors/phone'
import type { Detector, EntityType } from './types'

/**
 * Every detector the product knows about, in roadmap order.
 *
 * To ship a planned detector:
 *   1. Write `detectors/<name>.ts` exporting a `detect` function.
 *   2. Set `detect` and flip `status` to 'live' below.
 *   3. Run `npm test`. The registry test checks that every live detector
 *      catches all of its `examples`.
 *
 * The UI reads this list directly, so the Detectors page and the filter
 * chips update on their own.
 */
export const DETECTORS: Detector[] = [
  {
    type: 'EMAIL',
    label: 'Email address',
    description: 'Addresses like name@company.com, including plus-tags and subdomains.',
    status: 'live',
    examples: ['jordan.lee@example.com', 'ops+alerts@mail.acme.io'],
    detect: detectEmail,
  },
  {
    type: 'PHONE',
    label: 'Phone number',
    description: 'US and Canada numbers with or without a +1 country code.',
    status: 'live',
    validation: 'Lower confidence when the number has no separators',
    examples: ['(555) 123-4567', '+1 555-123-4567', '555.123.4567'],
    detect: detectPhone,
  },
  {
    type: 'SSN',
    label: 'Social Security number',
    description: 'US SSNs in the 123-45-6789 format.',
    status: 'planned',
    validation: 'Reject area 000, 666 and 900-999; reject group 00 and serial 0000',
    examples: ['123-45-6789'],
  },
  {
    type: 'CREDIT_CARD',
    label: 'Payment card number',
    description: 'Visa, Mastercard, Amex and Discover numbers, spaced or unspaced.',
    status: 'planned',
    validation: 'Luhn checksum and issuer prefix',
    examples: ['4111 1111 1111 1111', '378282246310005'],
  },
  {
    type: 'IP_ADDRESS',
    label: 'IP address',
    description: 'IPv4 and IPv6 addresses.',
    status: 'planned',
    validation: 'Each IPv4 octet in 0-255',
    examples: ['192.168.10.24', '2001:db8::8a2e:370:7334'],
  },
  {
    type: 'DATE_OF_BIRTH',
    label: 'Date of birth',
    description: 'Dates near words like "born" or "DOB".',
    status: 'planned',
    validation: 'Needs a context keyword nearby, or every date becomes PII',
    examples: ['DOB: 04/12/1991'],
  },
  {
    type: 'API_KEY',
    label: 'Secret or API key',
    description: 'Provider keys and tokens such as AWS access keys and GitHub tokens.',
    status: 'planned',
    validation: 'Known provider prefixes plus an entropy check',
    examples: ['AKIAIOSFODNN7EXAMPLE', 'ghp_1234567890abcdefghijklmnopqrstuvwxyz'],
  },
  {
    type: 'IBAN',
    label: 'Bank account (IBAN)',
    description: 'International bank account numbers.',
    status: 'planned',
    validation: 'Mod-97 checksum',
    examples: ['GB82 WEST 1234 5698 7654 32'],
  },
  {
    type: 'PASSPORT',
    label: 'Passport number',
    description: 'US passport numbers near the word "passport".',
    status: 'planned',
    validation: 'Context keyword required',
    examples: ['Passport no. 963545637'],
  },
  {
    type: 'STREET_ADDRESS',
    label: 'Street address',
    description: 'US street addresses with a number, street name and suffix.',
    status: 'planned',
    validation: 'Pattern plus a street-suffix dictionary',
    examples: ['1420 Elm Street, Denton, TX 76201'],
  },
  {
    type: 'PERSON_NAME',
    label: 'Person name',
    description: 'Names of people. Patterns alone cannot do this well.',
    status: 'planned',
    validation: 'Needs a name list or an NER model, likely server-side',
    examples: ['Jordan Lee'],
  },
]

export const DETECTOR_BY_TYPE = Object.fromEntries(DETECTORS.map((d) => [d.type, d])) as Record<
  EntityType,
  Detector
>

export const liveDetectors = () => DETECTORS.filter((d) => d.status === 'live' && d.detect)
