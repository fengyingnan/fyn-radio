import type { ReactNode } from 'react'
import { Link } from 'react-router'

const tones = {
  solid: {
    light:
      'bg-cream text-charcoal hover:bg-burgundy hover:text-cream',
    dark: 'bg-charcoal text-cream hover:bg-burgundy hover:text-cream',
  },
  ghost: {
    light:
      'border border-cream/40 text-cream hover:border-cream hover:bg-cream hover:text-charcoal',
    dark: 'border border-charcoal/30 text-charcoal hover:border-charcoal hover:bg-charcoal hover:text-cream',
  },
} as const

export function StationLink({
  to,
  children,
  tone = 'solid',
  ink = 'light',
}: {
  to: string
  children: ReactNode
  tone?: keyof typeof tones
  ink?: 'light' | 'dark'
}) {
  return (
    <Link
      to={to}
      className={`inline-flex items-center justify-between gap-8 px-4 py-3 text-[11px] font-medium tracking-[0.22em] uppercase transition-colors ${tones[tone][ink]}`}
    >
      <span>{children}</span>
      <svg viewBox="0 0 24 12" className="h-3 w-6" aria-hidden="true">
        <path
          d="M0 6h22M16 1l6 5-6 5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
        />
      </svg>
    </Link>
  )
}
