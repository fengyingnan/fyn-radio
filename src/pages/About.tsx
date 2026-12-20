import { useEffect, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { RadioStage, type RadioPhase } from '../components/about/RadioStage'
import { aboutNotes } from '../data/aboutNotes'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

function pickNoteIndex(previous: number | null) {
  if (aboutNotes.length <= 1) return 0
  let next = Math.floor(Math.random() * aboutNotes.length)
  while (next === previous) {
    next = Math.floor(Math.random() * aboutNotes.length)
  }
  return next
}

function Typewriter({ text }: { text: string }) {
  const reduce = useReducedMotion()
  const [count, setCount] = useState(reduce ? text.length : 0)

  useEffect(() => {
    if (reduce) {
      setCount(text.length)
      return
    }

    setCount(0)
    const id = window.setInterval(() => {
      setCount((current) => {
        if (current >= text.length) {
          window.clearInterval(id)
          return current
        }
        return current + 1
      })
    }, 28)

    return () => window.clearInterval(id)
  }, [reduce, text])

  const done = count >= text.length

  return (
    <p className="mt-5 whitespace-pre-line text-sm leading-7 text-charcoal/80 md:text-[15px]">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.slice(0, count)}
        {done ? null : <span className="text-burgundy">▍</span>}
      </span>
    </p>
  )
}

export function About() {
  const [phase, setPhase] = useState<RadioPhase>('closed')
  const [profileOpen, setProfileOpen] = useState(false)
  const [noteIndex, setNoteIndex] = useState<number | null>(null)
  useDocumentTitle('About — FYN RADIO')

  const note = aboutNotes[noteIndex ?? 0]

  const toggleRadio = () => {
    if (phase === 'closed') {
      setPhase('open')
      setProfileOpen(false)
      return
    }
    const loaded = phase === 'loaded'
    setPhase('closed')
    if (loaded) {
      setNoteIndex((current) => pickNoteIndex(current))
      setProfileOpen(true)
    }
  }

  return (
    <section className="relative h-svh overflow-hidden bg-cream text-charcoal">
      <div className="absolute inset-0">
        <RadioStage phase={phase} onToggle={toggleRadio} />
      </div>

      {phase !== 'loaded' && !profileOpen ? (
        <p className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-5 py-4 text-center text-sm leading-relaxed text-charcoal/70">
          点击磁带，放入磁带，你会获得一条随机关于我的个人评价
        </p>
      ) : null}

      {phase !== 'closed' ? (
        <div className="absolute bottom-16 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-3">
          <p className="text-[11px] tracking-[0.18em] text-charcoal/55 uppercase">
            {phase === 'loaded' ? 'Tape loaded' : 'Radio open'}
          </p>
          {phase === 'open' ? (
            <button
              type="button"
              className="border border-charcoal/30 px-4 py-3 text-[11px] tracking-[0.2em] uppercase hover:bg-charcoal hover:text-cream"
              onClick={() => setPhase('loaded')}
            >
              Insert tape
            </button>
          ) : null}
          <button
            type="button"
            className="bg-charcoal px-4 py-3 text-[11px] tracking-[0.2em] text-cream uppercase hover:bg-burgundy"
            onClick={toggleRadio}
          >
            Close radio
          </button>
        </div>
      ) : null}

      {profileOpen ? (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-charcoal/35 px-5">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="about-profile-title"
            className="max-h-[min(80svh,40rem)] w-full max-w-lg overflow-y-auto border border-charcoal/15 bg-cream p-6 text-charcoal md:p-8"
          >
            <p className="text-[11px] tracking-[0.22em] text-burgundy uppercase">
              Tape {note.id} / 20
            </p>
            <h1 id="about-profile-title" className="mt-3 font-serif text-4xl tracking-tight">
              {note.title}
            </h1>
            <Typewriter key={note.id} text={note.body} />
            <button
              type="button"
              className="mt-8 bg-charcoal px-4 py-3 text-[11px] tracking-[0.2em] text-cream uppercase hover:bg-burgundy"
              onClick={() => setProfileOpen(false)}
            >
              Close
            </button>
          </div>
        </div>
      ) : null}
    </section>
  )
}
