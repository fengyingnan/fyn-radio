import { useState } from 'react'
import { station } from '../../data/station'

const meters = [
  { id: 'm1', level: 14, duration: 760, delay: 0 },
  { id: 'm2', level: 24, duration: 980, delay: 80 },
  { id: 'm3', level: 16, duration: 820, delay: 140 },
  { id: 'm4', level: 30, duration: 1100, delay: 40 },
  { id: 'm5', level: 12, duration: 700, delay: 200 },
  { id: 'm6', level: 26, duration: 920, delay: 120 },
  { id: 'm7', level: 18, duration: 860, delay: 260 },
  { id: 'm8', level: 32, duration: 1040, delay: 60 },
  { id: 'm9', level: 15, duration: 780, delay: 180 },
  { id: 'm10', level: 22, duration: 900, delay: 300 },
  { id: 'm11', level: 11, duration: 740, delay: 100 },
  { id: 'm12', level: 28, duration: 1080, delay: 220 },
]

const ticks = Array.from({ length: 21 }, (_, index) => index)

function formatDial(value: number) {
  return (value / 10).toFixed(1)
}

function PlayMark({ playing }: { playing: boolean }) {
  if (playing) {
    return (
      <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden="true">
        <rect x="1" y="1" width="3.5" height="10" fill="currentColor" />
        <rect x="7.5" y="1" width="3.5" height="10" fill="currentColor" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden="true">
      <path d="M2 1.2 L11 6 L2 10.8 Z" fill="currentColor" />
    </svg>
  )
}

export function FrequencyPlayer() {
  const initialDial = Math.round(Number(station.frequency) * 10)
  const [dial, setDial] = useState(initialDial)
  const [playing, setPlaying] = useState(false)
  const readout = formatDial(dial)

  return (
    <section
      aria-label="Personal Frequency"
      className="relative bg-umber p-3 md:p-4"
    >
      <span className="absolute top-2 left-2 h-1.5 w-1.5 bg-charcoal/80" />
      <span className="absolute top-2 right-2 h-1.5 w-1.5 bg-charcoal/80" />
      <span className="absolute bottom-2 left-2 h-1.5 w-1.5 bg-charcoal/80" />
      <span className="absolute right-2 bottom-2 h-1.5 w-1.5 bg-charcoal/80" />
      <div
        className="border border-cream/10 bg-charcoal px-5 py-6 md:px-8 md:py-7"
        style={{ colorScheme: 'dark' }}
      >
        <div className="flex items-center justify-between gap-4">
          <p className="text-[10px] tracking-[0.28em] text-cream/55">
            PERSONAL FREQUENCY
          </p>
          <p className="font-mono text-[10px] tracking-[0.18em] text-cream/70">
            {playing ? 'MONITOR LIVE' : 'MONITOR STANDBY'}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-mono text-5xl font-medium tracking-tight text-cream tabular-nums md:text-7xl">
              {readout}
              <span className="ml-3 align-middle font-sans text-[11px] tracking-[0.22em] text-umber">
                {station.band}
              </span>
            </p>
            <p className="mt-2 font-serif text-xl italic text-cream/90 md:text-2xl">
              Night program — operator’s monitor
            </p>
          </div>
          <button
            type="button"
            aria-pressed={playing}
            onClick={() => setPlaying((value) => !value)}
            className="inline-flex shrink-0 cursor-pointer items-center gap-3 bg-cream px-4 py-3 text-[11px] font-medium tracking-[0.2em] text-charcoal uppercase transition-colors hover:bg-burgundy hover:text-cream"
          >
            <PlayMark playing={playing} />
            {playing ? 'Pause' : 'Play'}
          </button>
        </div>

        <div className="mt-8">
          <p className="mb-2 text-[10px] tracking-[0.22em] text-cream/40">LEVEL</p>
          <div
            className="fyn-meter"
            data-live={playing ? 'true' : 'false'}
            aria-hidden="true"
          >
            {meters.map((meter) => (
              <span
                key={meter.id}
                style={{
                  height: `${meter.level + 8}px`,
                  animationDuration: `${meter.duration}ms`,
                  animationDelay: `${meter.delay}ms`,
                }}
              />
            ))}
          </div>
          <div className="mt-4">
            <div aria-hidden="true" className="mb-1 flex h-4 items-end justify-between">
              {ticks.map((tick) => (
                <span
                  key={`tick-${tick}`}
                  className={`w-px bg-cream/45 ${tick % 5 === 0 ? 'h-4' : 'h-2'}`}
                />
              ))}
            </div>
            <label htmlFor="personal-frequency" className="sr-only">
              Frequency dial
            </label>
            <input
              id="personal-frequency"
              className="fyn-dial"
              type="range"
              min={880}
              max={1080}
              step={1}
              value={dial}
              aria-valuetext={`${readout} ${station.band}`}
              onChange={(event) => setDial(Number(event.target.value))}
            />
            <div className="mt-1 flex justify-between font-mono text-[10px] tracking-[0.16em] text-cream/40">
              <span>88.0</span>
              <span>98.0</span>
              <span>108.0</span>
            </div>
          </div>
        </div>
        <p className="mt-5 text-[10px] tracking-[0.18em] text-cream/40">
          VISUAL MONITOR · AUDIO ARRIVES IN A LATER PROGRAM
        </p>
      </div>
    </section>
  )
}
