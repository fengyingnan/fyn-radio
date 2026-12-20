import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { TEXT_FADE_MS, useStackedCopyHeld } from './stackedTransition'

export function PageCopy({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  const reduce = useReducedMotion()
  const held = useStackedCopyHeld()
  const hidden = held && reduce !== true

  return (
    <motion.div
      className={className}
      data-page-copy=""
      initial={false}
      animate={{ opacity: hidden ? 0 : 1 }}
      transition={{
        duration: hidden || reduce ? 0 : TEXT_FADE_MS / 1000,
        ease: 'easeOut',
      }}
      style={{ pointerEvents: hidden ? 'none' : undefined }}
      aria-hidden={hidden}
    >
      {children}
    </motion.div>
  )
}
