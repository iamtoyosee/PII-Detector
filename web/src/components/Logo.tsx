/** Three lines of a document, the middle one under a highlighter. */
export function Logo({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect width="32" height="32" rx="7" fill="var(--color-ink)" />
      <rect x="7" y="9" width="18" height="3" rx="1.5" fill="var(--color-paper)" />
      <rect x="7" y="15" width="11" height="4" rx="1" fill="var(--color-pii-email)" />
      <rect x="7" y="22" width="14" height="3" rx="1.5" fill="var(--color-paper)" />
    </svg>
  )
}
