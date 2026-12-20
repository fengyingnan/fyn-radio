import type { ReactNode } from 'react'

const tones = {
  cream: 'text-cream/60',
  charcoal: 'text-charcoal/55',
  burgundy: 'text-burgundy',
} as const

export function Eyebrow({
  children,
  tone = 'cream',
}: {
  children: ReactNode
  tone?: keyof typeof tones
}) {
  return (
    <p className={`text-[11px] tracking-[0.28em] uppercase ${tones[tone]}`}>
      {children}
    </p>
  )
}
