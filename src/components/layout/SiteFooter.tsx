import { Link } from 'react-router'
import { navLinks, station } from '../../data/station'

export function SiteFooter() {
  return (
    <footer className="border-t border-cream/15 bg-charcoal text-cream">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-12 md:grid-cols-12 md:px-10">
        <div className="md:col-span-5">
          <p className="font-serif text-4xl tracking-tight">{station.name}</p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-cream/65">
            A personal station for work, a night desk, and the long program.
          </p>
        </div>
        <nav className="md:col-span-3" aria-label="Footer">
          <ul className="space-y-2">
            {navLinks.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className="text-[11px] tracking-[0.22em] text-cream/70 uppercase hover:text-cream"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-4 md:text-right">
          <p className="font-mono text-sm">
            {station.frequency} {station.band}
          </p>
          <p className="mt-2 text-[11px] tracking-[0.2em] text-cream/50 uppercase">
            {station.tagline}
          </p>
        </div>
      </div>
      <div className="border-t border-cream/10">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 text-[10px] tracking-[0.18em] text-cream/40 uppercase md:px-10">
          <span>FYN Radio</span>
          <span>Night program</span>
        </div>
      </div>
    </footer>
  )
}
