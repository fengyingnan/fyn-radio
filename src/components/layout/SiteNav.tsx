import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { navLinks } from '../../data/station'
import { OnAirLamp } from '../radio/OnAirLamp'

export function SiteNav() {
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const [menuPath, setMenuPath] = useState(location.pathname)
  const lightPage =
    location.pathname === '/records' ||
    location.pathname === '/about' ||
    location.pathname.startsWith('/project/')
  const ink = open || !lightPage ? 'text-cream' : 'text-charcoal'
  const mute = open || !lightPage ? 'text-cream/50' : 'text-charcoal/50'
  const hover = open || !lightPage ? 'hover:text-cream' : 'hover:text-charcoal'
  const active = open || !lightPage ? 'text-cream' : 'text-charcoal'

  if (menuPath !== location.pathname) {
    setMenuPath(location.pathname)
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return

    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }

    const media = window.matchMedia('(min-width: 768px)')
    function closeIfDesktop() {
      if (media.matches) setOpen(false)
    }

    window.addEventListener('keydown', onKey)
    media.addEventListener('change', closeIfDesktop)

    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
      media.removeEventListener('change', closeIfDesktop)
    }
  }, [open])

  return (
    <header className={`fixed top-0 right-0 left-0 z-40 bg-transparent ${ink}`}>
      <a href="#content" className="skip-link">
        Skip to content
      </a>
      <div className="relative z-10 mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-6 pr-5 pl-[8.75rem] md:pr-10 md:pl-[9.25rem]">
        <div className="flex items-center gap-10">
          <Link to="/" className="flex items-baseline gap-3">
            <span className="font-serif text-[1.7rem] leading-none tracking-tight">
              FYN
            </span>
            <span className="text-[10px] tracking-[0.32em]">RADIO</span>
          </Link>
          <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `border-b pb-1 text-[11px] tracking-[0.24em] uppercase transition-colors ${
                    isActive
                      ? `border-burgundy ${active}`
                      : `border-transparent ${mute} ${hover}`
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-5">
          <OnAirLamp />
          <button
            type="button"
            className="cursor-pointer text-[11px] tracking-[0.22em] uppercase md:hidden"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>
      {open ? (
        <div
          id="site-menu"
          className="fixed inset-0 z-0 flex flex-col bg-charcoal px-6 pt-24 md:hidden"
        >
          <nav className="flex flex-col gap-5" aria-label="Mobile">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `font-serif text-5xl tracking-tight ${
                    isActive ? 'text-cream italic' : 'text-cream/65'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <p className="mt-auto pb-10 font-mono text-sm text-cream/55">
            104.7 FM
          </p>
        </div>
      ) : null}
    </header>
  )
}
