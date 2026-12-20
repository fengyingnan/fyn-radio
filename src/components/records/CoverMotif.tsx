import type { ReactElement } from 'react'
import type { CoverMotifName } from '../../data/projects'

function IdentityCover() {
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden="true">
      <rect width="400" height="400" fill="#1A1918" />
      <text
        x="58"
        y="228"
        fill="#F3E8D7"
        fontFamily="Instrument Serif, Georgia, serif"
        fontSize="118"
      >
        FYN
      </text>
      <rect x="58" y="252" width="128" height="7" fill="#6B1F2A" />
      <text
        x="58"
        y="292"
        fill="#8B6048"
        fontFamily="IBM Plex Mono, ui-monospace, monospace"
        fontSize="14"
        letterSpacing="4"
      >
        IDENT
      </text>
    </svg>
  )
}

function LedgerCover() {
  const lines = [0, 1, 2, 3, 4, 5, 6, 7, 8]
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden="true">
      <rect width="400" height="400" fill="#F3E8D7" />
      {lines.map((line) => (
        <line
          key={line}
          x1="52"
          x2="360"
          y1={64 + line * 34}
          y2={64 + line * 34}
          stroke="#1A1918"
          strokeOpacity={line === 0 ? 0.85 : 0.16}
        />
      ))}
      <rect x="248" y="112" width="112" height="196" fill="#263A2D" />
      <rect x="52" y="292" width="72" height="72" fill="#6B1F2A" />
    </svg>
  )
}

function SignalCover() {
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden="true">
      <rect width="400" height="400" fill="#263A2D" />
      <path
        d="M36 332 A230 230 0 0 1 364 332"
        fill="none"
        stroke="#F3E8D7"
        strokeWidth="2"
      />
      <path
        d="M78 332 A170 170 0 0 1 322 332"
        fill="none"
        stroke="#F3E8D7"
        strokeWidth="2"
      />
      <path
        d="M122 332 A110 110 0 0 1 278 332"
        fill="none"
        stroke="#F3E8D7"
        strokeWidth="2"
      />
      <path
        d="M164 332 A52 52 0 0 1 236 332"
        fill="none"
        stroke="#6B1F2A"
        strokeWidth="8"
      />
      <rect x="188" y="64" width="24" height="24" fill="#F3E8D7" />
    </svg>
  )
}

function FanCover() {
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden="true">
      <rect width="400" height="400" fill="#8B6048" />
      <polygon points="200,360 36,48 118,48" fill="#F3E8D7" />
      <polygon points="200,360 150,36 214,36" fill="#6B1F2A" />
      <polygon points="200,360 250,48 340,48" fill="#F3E8D7" />
      <polygon points="200,360 364,90 364,196" fill="#1A1918" />
    </svg>
  )
}

function StaticCover() {
  const bands = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden="true">
      <rect width="400" height="400" fill="#6B1F2A" />
      {bands.map((band) => (
        <rect
          key={band}
          x="0"
          y={18 + band * 24}
          width="400"
          height={band % 4 === 0 ? 3 : 1}
          fill="#F3E8D7"
          opacity={band % 4 === 0 ? 0.9 : 0.32}
        />
      ))}
      <rect x="214" y="148" width="128" height="164" fill="#1A1918" />
    </svg>
  )
}

function ArchiveCover() {
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden="true">
      <rect width="400" height="400" fill="#F3E8D7" />
      <circle cx="214" cy="200" r="132" fill="#263A2D" />
      <circle
        cx="214"
        cy="200"
        r="78"
        fill="none"
        stroke="#6B1F2A"
        strokeWidth="11"
      />
      <circle cx="214" cy="200" r="16" fill="#F3E8D7" />
      <rect x="48" y="48" width="36" height="36" fill="#1A1918" />
    </svg>
  )
}

const covers = {
  identity: IdentityCover,
  ledger: LedgerCover,
  signal: SignalCover,
  fan: FanCover,
  static: StaticCover,
  archive: ArchiveCover,
} satisfies Record<CoverMotifName, () => ReactElement>

export function CoverMotif({ motif }: { motif: CoverMotifName }) {
  const Motif = covers[motif]
  return <Motif />
}
