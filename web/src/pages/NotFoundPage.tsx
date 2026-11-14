import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-[62ch] py-16">
      <h1 className="text-[40px] font-bold tracking-[-0.025em]">This page doesn't exist</h1>
      <p className="mt-3 text-[17px] text-ink-2">Check the address, or go back to scanning text.</p>
      <Link to="/" className="mt-6 inline-block rounded-md bg-action px-4 py-2 font-semibold text-white hover:bg-action-deep">
        Go to Analyze
      </Link>
    </div>
  )
}
