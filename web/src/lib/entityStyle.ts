import type { EntityType } from '../engine'

/** CSS color variable for each entity type's highlighter. */
export const ENTITY_COLOR: Record<EntityType, string> = {
  EMAIL: 'var(--color-pii-email)',
  PHONE: 'var(--color-pii-phone)',
  SSN: 'var(--color-pii-ssn)',
  CREDIT_CARD: 'var(--color-pii-card)',
  IP_ADDRESS: 'var(--color-pii-ip)',
  DATE_OF_BIRTH: 'var(--color-pii-dob)',
  API_KEY: 'var(--color-pii-key)',
  IBAN: 'var(--color-pii-iban)',
  PASSPORT: 'var(--color-pii-passport)',
  STREET_ADDRESS: 'var(--color-pii-address)',
  PERSON_NAME: 'var(--color-pii-name)',
}

/** Short names for tight spaces such as filter chips. */
export const ENTITY_SHORT: Record<EntityType, string> = {
  EMAIL: 'Email',
  PHONE: 'Phone',
  SSN: 'SSN',
  CREDIT_CARD: 'Card',
  IP_ADDRESS: 'IP',
  DATE_OF_BIRTH: 'Birth date',
  API_KEY: 'Secret',
  IBAN: 'IBAN',
  PASSPORT: 'Passport',
  STREET_ADDRESS: 'Address',
  PERSON_NAME: 'Name',
}
