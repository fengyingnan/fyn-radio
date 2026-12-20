import { useState, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router'
import type { Project } from '../../data/projects'
import { CdFace } from './CdFace'

function RecordVisual({
  project,
  active,
}: {
  project: Project
  active: boolean
}) {
  const reduce = useReducedMotion()
  const motionOff = reduce === true

  return (
    <div className="relative mr-[30%]">
      <motion.div
        className="absolute top-[8%] left-[48%] z-0 aspect-square w-[88%]"
        initial={false}
        animate={
          active && !motionOff ? { x: 46, rotate: 22 } : { x: 0, rotate: -7 }
        }
        transition={
          motionOff
            ? { duration: 0 }
            : { type: 'spring', stiffness: 260, damping: 24 }
        }
      >
        <CdFace accent={project.accent} />
      </motion.div>
      <div className="relative z-10 aspect-square overflow-hidden bg-charcoal shadow-[8px_10px_0_rgba(26,25,24,0.16)]">
        <img src={project.cover} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-y-0 left-0 flex w-9 items-center justify-center bg-charcoal text-cream">
          <span className="text-[10px] tracking-[0.18em] [writing-mode:vertical-rl]">
            {project.catalog}
          </span>
        </div>
      </div>
    </div>
  )
}

export function RecordItem({ project }: { project: Project }) {
  const [active, setActive] = useState(false)

  return (
    <Link
      to={`/project/${project.slug}`}
      className="relative z-0 block hover:z-20 focus-visible:z-20"
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
    >
      <RecordVisual project={project} active={active} />
      <div className="mt-5 mr-[30%]">
        <h2 className="font-serif text-[2rem] leading-none tracking-tight">
          {project.title}
        </h2>
        <p className="mt-2 text-[11px] tracking-[0.2em] uppercase text-charcoal/55">
          {project.category}
          <span className="mx-2 text-umber">·</span>
          {project.year}
        </p>
      </div>
    </Link>
  )
}

export function InteractiveSleeve({
  project,
  className,
  children,
}: {
  project: Project
  className?: string
  children?: ReactNode
}) {
  const [active, setActive] = useState(false)

  return (
    <div
      className={className}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
    >
      <RecordVisual project={project} active={active} />
      {children}
    </div>
  )
}
