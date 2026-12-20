import { useCallback, useEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react'
import { Link, useNavigate } from 'react-router'
import { PageCopy } from '../layout/PageCopy'
import { projects } from '../../data/projects'
import type { Project } from '../../data/projects'
import { publicUrl } from '../../lib/publicUrl'

const controlClass =
  'cursor-pointer border border-charcoal/25 px-3 py-2 text-[10px] tracking-[0.2em] uppercase transition-colors hover:bg-charcoal hover:text-cream'

const followSpring = { type: 'spring' as const, stiffness: 340, damping: 28, mass: 0.45 }
const releaseSpring = { type: 'spring' as const, stiffness: 130, damping: 8, mass: 0.7 }

function wobblePath(radius: number, amount: number) {
  const count = 28
  const points = Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2
    const wander = 1 + (Math.random() - 0.5) * amount
    return [50 + Math.cos(angle) * radius * wander, 50 + Math.sin(angle) * radius * wander]
  })
  const midpoint = (index: number) => {
    const current = points[index]
    const next = points[(index + 1) % count]
    return [(current[0] + next[0]) / 2, (current[1] + next[1]) / 2]
  }
  let path = `M ${midpoint(count - 1).join(' ')}`
  for (let index = 0; index < count; index += 1) {
    path += ` Q ${points[index].join(' ')} ${midpoint(index).join(' ')}`
  }
  return path
}

function finePointer() {
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches
}

function PictureDisc({ project, flipped }: { project: Project; flipped: boolean }) {
  return (
    <motion.div
      className="relative h-full w-full"
      style={{ transformStyle: 'preserve-3d' }}
      initial={false}
      animate={{ rotateY: flipped ? 180 : 0 }}
      transition={{ type: 'spring', stiffness: 90, damping: 16 }}
    >
      {Array.from({ length: 6 }, (_, layer) => (
        <div
          key={layer}
          className="absolute inset-0 rounded-full"
          style={{
            background:
              layer === 0
                ? 'conic-gradient(from 200deg, #f3eee6 0%, #c9c3ba 42%, #ebe4da 72%, #9c978f 100%)'
                : '#2e2c2a',
            transform: `translateZ(${-1.5 - layer * 2}px) scale(${layer === 0 ? 1.02 : 1})`,
          }}
        />
      ))}
      <div className="disc-face">
        <img
          src={project.cover}
          alt=""
          className="absolute inset-0 h-full w-full object-contain"
        />
      </div>
      <div className="disc-face bg-[#141312]" style={{ transform: 'rotateY(180deg)' }}>
        <div
          className="absolute inset-0"
          style={{
            background:
              'repeating-radial-gradient(circle at 50% 50%, rgba(243,232,215,0.2) 0 1px, transparent 1px 3px)',
          }}
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center px-[18%] text-center text-cream">
          <p className="font-mono text-[10px] tracking-[0.2em]">{project.catalog}</p>
          <p className="mt-2 font-serif text-[1.65rem] leading-none">{project.title}</p>
          <div className="my-3 h-8 w-8 rounded-full bg-cream" />
          <p className="text-[10px] tracking-[0.18em] uppercase">{project.category}</p>
          <p className="mt-2 font-mono text-[10px] text-cream/70">{project.frequency} FM</p>
        </div>
      </div>
    </motion.div>
  )
}

function ShelfDisc({
  project,
  flipped,
  motionOff,
}: {
  project: Project
  flipped: boolean
  motionOff: boolean
}) {
  const tiltX = useMotionValue(0)
  const tiltY = useMotionValue(0)
  const hotRef = useRef(false)
  const sample = useRef({ x: 0, y: 0, t: 0, vx: 0, vy: 0 })
  const [hot, setHot] = useState(false)
  const [loopA, setLoopA] = useState('')
  const [loopB, setLoopB] = useState('')

  useEffect(() => {
    if (!hot) return
    const draw = () => {
      setLoopA(wobblePath(41.2, 0.085))
      setLoopB(wobblePath(43.6, 0.1))
    }
    draw()
    const id = window.setInterval(draw, 100)
    return () => window.clearInterval(id)
  }, [hot])

  function pointOf(event: React.PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    return {
      rect,
      px: (event.clientX - rect.left) / rect.width - 0.5,
      py: (event.clientY - rect.top) / rect.height - 0.5,
    }
  }

  function release(event: React.PointerEvent<HTMLDivElement>) {
    if (!hotRef.current) return
    hotRef.current = false
    setHot(false)
    if (motionOff) {
      tiltX.set(0)
      tiltY.set(0)
      return
    }
    const { rect } = pointOf(event)
    const kickX = clamp(-sample.current.vy * (32 / (rect.height * 0.5)) * 1000, -120, 120)
    const kickY = clamp(sample.current.vx * (36 / (rect.width * 0.5)) * 1000, -140, 140)
    void animate(tiltX, 0, { ...releaseSpring, velocity: kickX })
    void animate(tiltY, 0, { ...releaseSpring, velocity: kickY })
  }

  function track(event: React.PointerEvent<HTMLDivElement>) {
    if (motionOff || !finePointer()) return
    const { px, py } = pointOf(event)
    if (px * px + py * py > 0.27) {
      release(event)
      return
    }
    const now = performance.now()
    const previous = sample.current
    const dt = Math.max(16, now - previous.t)
    if (previous.t) {
      previous.vx = (event.clientX - previous.x) / dt
      previous.vy = (event.clientY - previous.y) / dt
    }
    previous.x = event.clientX
    previous.y = event.clientY
    previous.t = now
    if (!hotRef.current) {
      hotRef.current = true
      setHot(true)
    }
    void animate(tiltX, py * 32, followSpring)
    void animate(tiltY, -px * 36, followSpring)
  }

  return (
    <motion.div
      className="relative h-full w-full"
      style={{ rotateX: tiltX, rotateY: tiltY, transformStyle: 'preserve-3d' }}
      onPointerMove={track}
      onPointerLeave={release}
    >
      <PictureDisc project={project} flipped={flipped} />
      <svg
        viewBox="0 0 100 100"
        aria-hidden="true"
        className="pointer-events-none absolute inset-[-14%] overflow-visible"
        style={{
          transform: 'translateZ(2px)',
          opacity: hot ? 1 : 0,
          transition: motionOff ? 'none' : `opacity ${hot ? 0.45 : 0.3}s linear`,
        }}
      >
        <path
          d={loopA}
          fill="none"
          stroke="#1A1918"
          strokeWidth="1.7"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={loopB}
          fill="none"
          stroke="#1A1918"
          strokeWidth="1.35"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </motion.div>
  )
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

export function RecordShelf() {
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  const motionOff = reduce === true
  const stageRef = useRef<HTMLDivElement>(null)
  const lock = useRef(false)
  const indexOpenRef = useRef(false)
  const lean = useMotionValue(0)
  const [active, setActive] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [indexOpen, setIndexOpen] = useState(false)
  const [diameter, setDiameter] = useState(420)

  const total = projects.length
  const project = projects[active]

  useEffect(() => {
    indexOpenRef.current = indexOpen
  }, [indexOpen])

  const spring = motionOff
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 170, damping: 24 }

  const step = useCallback(
    (direction: number) => {
      if (lock.current || indexOpenRef.current) return
      lock.current = true
      setFlipped(false)
      setActive((current) => (current + direction + total) % total)
      if (!motionOff) {
        void animate(lean, 0, {
          type: 'spring',
          stiffness: 120,
          damping: 9,
          velocity: direction * -110,
        })
      }
      window.scrollTo({ top: 0 })
      window.setTimeout(() => {
        lock.current = false
      }, motionOff ? 0 : 460)
    },
    [lean, motionOff, total],
  )

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    const measure = () => {
      const next = Math.min(stage.clientWidth * 0.52, stage.clientHeight * 0.78, 460)
      setDiameter(Math.max(220, next))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(stage)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    const onWheel = (event: WheelEvent) => {
      if (indexOpenRef.current) return
      if (Math.abs(event.deltaY) < 6 && Math.abs(event.deltaX) < 6) return
      event.preventDefault()
      const delta =
        Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY
      step(delta > 0 ? 1 : -1)
    }

    stage.addEventListener('wheel', onWheel, { passive: false })
    return () => stage.removeEventListener('wheel', onWheel)
  }, [step])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target
      const onControl =
        target instanceof HTMLElement && Boolean(target.closest('a, button'))

      if (event.key === 'Escape') {
        setIndexOpen(false)
        return
      }
      if (indexOpenRef.current) return
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        step(1)
        return
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        step(-1)
        return
      }
      if (onControl) return
      if (event.key === ' ') {
        event.preventDefault()
        setFlipped((value) => !value)
      }
      if (event.key === 'Enter') {
        event.preventDefault()
        navigate(`/project/${projects[active].slug}`)
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active, navigate, step])

  function choose(index: number) {
    if (index === active) {
      navigate(`/project/${project.slug}`)
      return
    }
    setFlipped(false)
    setActive(index)
  }

  return (
    <section className="relative flex min-h-svh flex-col bg-cream pt-16 text-charcoal lg:h-svh lg:overflow-hidden">
      <PageCopy className="flex items-center justify-end gap-4 px-5 pt-6 md:px-10">
        <div className="flex items-center gap-5">
          <p className="flex items-center gap-2 font-mono text-sm">
            <span className="inline-block h-5 overflow-hidden">
              <motion.div animate={{ y: `${-active * 1.25}rem` }} transition={spring}>
                {projects.map((item, index) => (
                  <span key={item.slug} className="block h-5 leading-5">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                ))}
              </motion.div>
            </span>
            <span className="text-charcoal/40">/ {String(total).padStart(2, '0')}</span>
          </p>
          <button
            type="button"
            className={controlClass}
            aria-expanded={indexOpen}
            onClick={() => setIndexOpen((value) => !value)}
          >
            Index
          </button>
        </div>
      </PageCopy>

      <div className="grid min-h-0 flex-1 lg:grid-cols-12">
        <div className="order-2 flex flex-col justify-end bg-cream px-5 py-8 text-charcoal md:px-10 lg:order-1 lg:col-span-4 lg:justify-center lg:bg-transparent lg:pt-12 lg:pb-12">
        <PageCopy
          className={indexOpen ? 'invisible pointer-events-none' : ''}
        >
          <div key={project.slug}>
              <p className="font-mono text-[11px] tracking-[0.16em] text-charcoal/45">
                {project.catalog}
              </p>
              <h1 className="y2k-slam mt-3 font-serif text-[clamp(3.2rem,6vw,5.6rem)] leading-[0.88]">
                {project.title}
              </h1>
              <dl className="mt-6 grid max-w-sm grid-cols-[6.5rem_1fr] gap-y-2 text-sm">
                <dt className="text-[10px] tracking-[0.18em] text-charcoal/45 uppercase">
                  Category
                </dt>
                <dd>{project.category}</dd>
                <dt className="text-[10px] tracking-[0.18em] text-charcoal/45 uppercase">
                  Year
                </dt>
                <dd>{project.year}</dd>
                <dt className="text-[10px] tracking-[0.18em] text-charcoal/45 uppercase">
                  Role
                </dt>
                <dd>{project.role}</dd>
              </dl>
              <p className="mt-5 max-w-sm leading-relaxed text-charcoal/75">{project.summary}</p>
          </div>

          <div className="mt-8 flex min-h-16 flex-wrap items-start gap-2">
            <button type="button" className={controlClass} onClick={() => step(-1)}>
              Previous
            </button>
            <button type="button" className={controlClass} onClick={() => step(1)}>
              Next
            </button>
            <button
              type="button"
              className={controlClass}
              aria-pressed={flipped}
              onClick={() => setFlipped((value) => !value)}
            >
              {flipped ? 'Front' : 'Flip'}
            </button>
            <Link
              to={`/project/${project.slug}`}
              className="bg-charcoal px-3 py-2 text-[10px] tracking-[0.2em] text-cream uppercase hover:bg-burgundy"
            >
              Open
            </Link>
            {project.link ? (
              <a
                href={publicUrl(project.link)}
                target={project.download ? undefined : '_blank'}
                rel={project.download ? undefined : 'noreferrer'}
                download={project.download}
                className="border border-charcoal/30 px-3 py-2 text-[10px] tracking-[0.2em] text-charcoal uppercase hover:border-charcoal hover:bg-charcoal hover:text-cream"
              >
                {project.linkLabel ?? 'Visit'}
              </a>
            ) : null}
          </div>
          <p className="mt-4 max-w-sm text-[11px] leading-relaxed tracking-[0.04em] text-charcoal/45">
            Arrow keys browse. Enter opens the record in front. Space flips the disc.
          </p>
          <p className="sr-only" aria-live="polite">
            {project.title}, {active + 1} of {total}
          </p>
        </PageCopy>
        </div>

        <div className="relative order-1 h-[58vh] overflow-hidden lg:col-span-8 lg:h-auto">
          <div ref={stageRef} className="shelf-stage relative h-full">
            <div className="pointer-events-none absolute top-[64%] left-1/2 h-10 w-[38%] -translate-x-1/2 rounded-full bg-charcoal/20 blur-lg" />
            <motion.div
              className="absolute inset-0"
              style={{ rotateX: 14, rotateZ: lean, transformStyle: 'preserve-3d' }}
            >
              {projects.map((item, index) => {
                const offset = index - active
                const wrapped =
                  offset > total / 2 ? offset - total : offset < -total / 2 ? offset + total : offset
                const distance = Math.abs(wrapped)
                const gap = diameter * 0.72
                return (
                  <motion.button
                    key={item.slug}
                    type="button"
                    aria-label={
                      index === active ? `Open ${item.title}` : `Bring ${item.title} forward`
                    }
                    aria-hidden={distance > 2}
                    className="absolute top-1/2 left-1/2 cursor-pointer border-0 bg-transparent p-0"
                    style={{
                      width: diameter,
                      height: diameter,
                      marginTop: -diameter / 2,
                      marginLeft: -diameter / 2,
                      zIndex: 20 - distance,
                      transformStyle: 'preserve-3d',
                      pointerEvents: distance > 2 ? 'none' : 'auto',
                    }}
                    initial={false}
                    animate={{
                      x: wrapped * gap,
                      z: distance === 0 ? 50 : -70 - distance * 80,
                      rotateY: wrapped * 28,
                      scale: distance === 0 ? 1 : 0.82,
                      opacity: distance > 2 ? 0 : 1,
                    }}
                    transition={spring}
                    onPointerUp={(event) => {
                      const startX = Number(event.currentTarget.dataset.x || event.clientX)
                      const startY = Number(event.currentTarget.dataset.y || event.clientY)
                      const dx = event.clientX - startX
                      const dy = event.clientY - startY
                      if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy)) {
                        step(dx < 0 ? 1 : -1)
                        return
                      }
                      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) return
                      choose(index)
                    }}
                    onPointerDown={(event) => {
                      event.currentTarget.dataset.x = String(event.clientX)
                      event.currentTarget.dataset.y = String(event.clientY)
                    }}
                  >
                    <ShelfDisc
                      project={item}
                      flipped={flipped && index === active}
                      motionOff={motionOff}
                    />
                  </motion.button>
                )
              })}
            </motion.div>
          </div>
        </div>
      </div>

      {indexOpen ? (
        <div className="absolute inset-0 z-30 overflow-y-auto bg-cream px-5 pt-24 pb-8 md:px-10">
            <div className="flex items-center justify-between">
              <p className="text-[11px] tracking-[0.28em] text-burgundy uppercase">Index</p>
              <button
                type="button"
                className={controlClass}
                autoFocus
                onClick={() => setIndexOpen(false)}
              >
                Close
              </button>
            </div>
            <ul className="mt-8 border-t border-charcoal/15">
              {projects.map((item, index) => (
                <li key={item.slug}>
                  <button
                    type="button"
                    className="grid w-full cursor-pointer grid-cols-[4.5rem_1fr_auto] items-baseline gap-4 border-b border-charcoal/15 py-4 text-left"
                    onClick={() => {
                      setFlipped(false)
                      setActive(index)
                      setIndexOpen(false)
                    }}
                  >
                    <span className="font-mono text-[11px] text-charcoal/45">{item.catalog}</span>
                    <span
                      className={`font-serif text-3xl tracking-tight md:text-5xl ${
                        index === active ? 'italic' : ''
                      }`}
                    >
                      {item.title}
                    </span>
                    <span className="text-sm text-charcoal/50">{item.year}</span>
                  </button>
                </li>
              ))}
            </ul>
        </div>
      ) : null}
    </section>
  )
}
