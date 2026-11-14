import { NavLink, Outlet } from 'react-router-dom'
import { EngineStatus } from './EngineStatus'
import { Logo } from './Logo'

const NAV = [
  { to: '/', label: 'Analyze', end: true },
  { to: '/detectors', label: 'Detectors', end: false },
  { to: '/engine', label: 'Engine', end: false },
]

export function AppShell() {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-paper focus:px-3 focus:py-2"
      >
        Skip to content
      </a>

      <header className="border-b border-desk-deep">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center gap-x-8 gap-y-3 px-5 py-4 sm:px-8">
          <NavLink to="/" className="flex items-center gap-2.5 rounded-md">
            <Logo className="size-7" />
            <span className="text-[17px] font-bold tracking-[-0.01em]">PII Detector</span>
          </NavLink>

          <nav aria-label="Main" className="order-3 flex w-full gap-1 sm:order-none sm:w-auto">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `rounded-md px-3 py-1.5 text-[15px] font-medium transition-colors ${
                    isActive ? 'bg-ink text-paper' : 'text-ink-2 hover:bg-desk-deep hover:text-ink'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto">
            <EngineStatus />
          </div>
        </div>
      </header>

      <main id="main" className="mx-auto w-full max-w-[1320px] flex-1 px-5 py-6 sm:px-8 sm:py-8">
        <Outlet />
      </main>

      <footer className="mx-auto w-full max-w-[1320px] px-5 pb-8 text-[13px] text-ink-3 sm:px-8">
        Text you paste here stays in this tab unless you point the app at your own detection API.
      </footer>
    </div>
  )
}
