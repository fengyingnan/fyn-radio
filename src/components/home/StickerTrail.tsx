import { useEffect, useRef, useState } from 'react'
import sticker01 from '../../assets/stickers/sticker-01.webp'
import sticker02 from '../../assets/stickers/sticker-02.webp'
import sticker03 from '../../assets/stickers/sticker-03.webp'
import sticker04 from '../../assets/stickers/sticker-04.webp'
import sticker05 from '../../assets/stickers/sticker-05.webp'
import sticker06 from '../../assets/stickers/sticker-06.webp'
import sticker07 from '../../assets/stickers/sticker-07.webp'
import sticker08 from '../../assets/stickers/sticker-08.webp'
import sticker09 from '../../assets/stickers/sticker-09.webp'
import sticker10 from '../../assets/stickers/sticker-10.webp'

const STICKERS = [
  sticker01,
  sticker02,
  sticker03,
  sticker04,
  sticker05,
  sticker06,
  sticker07,
  sticker08,
  sticker09,
  sticker10,
]

const GAP = 76
const LIFE = 700
const FADE = 250

type Stamp = {
  id: number
  src: string
  x: number
  y: number
  rotate: number
  scale: number
  fading: boolean
}

export function StickerTrail() {
  const [stamps, setStamps] = useState<Stamp[]>([])
  const last = useRef<{ x: number; y: number } | null>(null)
  const nextId = useRef(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const timers: number[] = []

    const onMove = (event: PointerEvent) => {
      const point = { x: event.clientX, y: event.clientY }
      const prev = last.current
      if (prev) {
        const dx = point.x - prev.x
        const dy = point.y - prev.y
        if (dx * dx + dy * dy < GAP * GAP) return
      }
      last.current = point

      const id = nextId.current
      nextId.current += 1
      const stamp: Stamp = {
        id,
        src: STICKERS[Math.floor(Math.random() * STICKERS.length)] ?? sticker01,
        x: point.x,
        y: point.y,
        rotate: (Math.random() - 0.5) * 28,
        scale: 0.72 + Math.random() * 0.46,
        fading: false,
      }
      setStamps((current) => [...current.slice(-18), stamp])

      timers.push(
        window.setTimeout(() => {
          setStamps((current) =>
            current.map((item) => (item.id === id ? { ...item, fading: true } : item)),
          )
        }, LIFE),
      )
      timers.push(
        window.setTimeout(() => {
          setStamps((current) => current.filter((item) => item.id !== id))
        }, LIFE + FADE),
      )
    }

    window.addEventListener('pointermove', onMove)
    return () => {
      window.removeEventListener('pointermove', onMove)
      timers.forEach((timer) => window.clearTimeout(timer))
    }
  }, [])

  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden" aria-hidden="true">
      {stamps.map((stamp) => (
        <img
          key={stamp.id}
          src={stamp.src}
          alt=""
          className="absolute w-[76px] max-w-[20vw] select-none"
          style={{
            left: stamp.x,
            top: stamp.y,
            opacity: stamp.fading ? 0 : 1,
            transform: `translate(-50%, -50%) rotate(${stamp.rotate}deg) scale(${stamp.scale})`,
            transition: `opacity ${FADE}ms ease`,
          }}
        />
      ))}
    </div>
  )
}
