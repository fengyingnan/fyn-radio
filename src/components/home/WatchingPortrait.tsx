import { useEffect, useRef } from 'react'
import headMask from '../../assets/head-mask.webp'
import homeBg from '../../assets/home-bg.webp'
import lookForward from '../../assets/look-forward.webp'
import lookLeft from '../../assets/look-left.webp'
import lookRight from '../../assets/look-right.webp'
import lookUp from '../../assets/look-up.webp'

const IMG_W = 1024
const IMG_H = 440
const FACE = { x: 646, y: 98, w: 92, h: 116 }

type Layout = {
  x: number
  y: number
  w: number
  h: number
}

type PoseName = 'left' | 'right' | 'up' | 'forward'

const POSE_SHIFT: Record<PoseName, { x: number; y: number }> = {
  left: { x: 0, y: 0 },
  right: { x: 1, y: 0 },
  up: { x: 0, y: 0 },
  forward: { x: 0, y: 0 },
}

function coverLayout(viewW: number, viewH: number): Layout {
  const scale = Math.max(viewW / IMG_W, viewH / IMG_H)
  const w = IMG_W * scale
  const h = IMG_H * scale
  const focusX = viewW < 768 ? 0.78 : 0.7
  return {
    x: (viewW - w) * focusX,
    y: (viewH - h) * 0.46,
    w,
    h,
  }
}

function clamp(value: number) {
  return Math.max(-1, Math.min(1, value))
}

function targetPose(look: { x: number; y: number }, engaged: boolean): PoseName | null {
  if (!engaged) return null
  const up = Math.max(0, -look.y)
  const across = Math.abs(look.x)
  if (up > 0.16 && up >= across) return 'up'
  if (look.x < -0.14) return 'left'
  if (look.x > 0.14) return 'right'
  if (Math.hypot(look.x, look.y) < 0.3) return 'forward'
  return null
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.decoding = 'async'
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error(src))
    image.src = src
  })
}

function prepare(ctx: CanvasRenderingContext2D) {
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
}

export function WatchingPortrait() {
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const stage = stageRef.current
    const canvas = canvasRef.current
    if (!stage || !canvas) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    let layout: Layout = { x: 0, y: 0, w: 0, h: 0 }
    let disposed = false
    let frame = 0
    let engaged = false
    const target = { x: 0, y: 0 }
    const current = { x: 0, y: 0 }
    let shown: PoseName | null = null
    const images: Partial<Record<'base' | 'mask' | PoseName, HTMLImageElement>> = {}
    const layer = document.createElement('canvas')

    const measure = () => {
      const rect = stage.getBoundingClientRect()
      layout = coverLayout(rect.width, rect.height)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.round(rect.width * dpr))
      canvas.height = Math.max(1, Math.round(rect.height * dpr))
      canvas.style.width = `${rect.width}px`
      canvas.style.height = `${rect.height}px`
      layer.width = canvas.width
      layer.height = canvas.height
    }

    const drawImage = (
      ctx: CanvasRenderingContext2D,
      image: HTMLImageElement,
      shiftX = 0,
      shiftY = 0,
    ) => {
      ctx.drawImage(
        image,
        layout.x + (shiftX / IMG_W) * layout.w,
        layout.y + (shiftY / IMG_H) * layout.h,
        layout.w,
        layout.h,
      )
    }

    const paint = () => {
      const ctx = canvas.getContext('2d')
      const base = images.base
      if (!ctx || !base || layout.w === 0) return
      const dpr = canvas.width / Math.max(canvas.clientWidth, 1)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      prepare(ctx)
      ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight)
      drawImage(ctx, base)
      if (reduce.matches) return

      const mask = images.mask
      const layerCtx = layer.getContext('2d')
      if (!mask || !layerCtx) return

      if (!shown) return
      const pose = images[shown]
      if (!pose) return

      const shift = POSE_SHIFT[shown]
      layerCtx.setTransform(1, 0, 0, 1, 0, 0)
      layerCtx.clearRect(0, 0, layer.width, layer.height)
      layerCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
      prepare(layerCtx)
      layerCtx.globalCompositeOperation = 'source-over'
      drawImage(layerCtx, pose, shift.x, shift.y)
      layerCtx.globalCompositeOperation = 'destination-in'
      drawImage(layerCtx, mask)
      layerCtx.globalCompositeOperation = 'source-over'

      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.drawImage(layer, 0, 0)
    }

    let posesLoading = false
    const loadPoses = () => {
      if (posesLoading || reduce.matches) return
      posesLoading = true
      Promise.all([loadImage(headMask), loadImage(lookLeft), loadImage(lookRight), loadImage(lookUp), loadImage(lookForward)])
        .then(([mask, left, right, up, forward]) => {
          if (disposed) return
          Object.assign(images, { mask, left, right, up, forward })
          paint()
        }).catch(() => { posesLoading = false })
    }

    const onMove = (event: PointerEvent) => {
      if (reduce.matches || layout.w === 0) return
      const rect = stage.getBoundingClientRect()
      const faceX = rect.left + layout.x + ((FACE.x + FACE.w / 2) / IMG_W) * layout.w
      const faceY = rect.top + layout.y + ((FACE.y + FACE.h / 2) / IMG_H) * layout.h
      const dx = event.clientX - faceX
      const dy = event.clientY - faceY
      const spanX = dx < 0 ? faceX - rect.left : rect.right - faceX
      const spanY = dy < 0 ? faceY - rect.top : rect.bottom - faceY
      engaged = true
      target.x = clamp(dx / Math.max(spanX, 1))
      target.y = clamp(dy / Math.max(spanY, 1))
      loadPoses()
      if (!frame) frame = requestAnimationFrame(tick)
    }

    const onLeave = () => {
      engaged = false
      target.x = 0
      target.y = 0
      current.x = 0
      current.y = 0
      shown = null
      cancelAnimationFrame(frame)
      frame = 0
      paint()
    }

    const tick = () => {
      frame = 0
      if (disposed) return
      current.x += (target.x - current.x) * 0.18
      current.y += (target.y - current.y) * 0.18
      shown = targetPose(current, engaged)
      paint()
      if (Math.abs(target.x - current.x) + Math.abs(target.y - current.y) > 0.002)
        frame = requestAnimationFrame(tick)
    }

    measure()
    const observer = new ResizeObserver(() => {
      measure()
      paint()
    })
    observer.observe(stage)

    loadImage(homeBg).then(base => {
      if (disposed) return
      images.base = base
      paint()
    }).catch(() => {})

    window.addEventListener('pointermove', onMove)
    document.documentElement.addEventListener('pointerleave', onLeave)

    return () => {
      disposed = true
      observer.disconnect()
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div ref={stageRef} className="absolute inset-0 overflow-hidden bg-[#140814] bg-cover bg-[position:70%_46%]" style={{ backgroundImage: `url(${homeBg})` }} aria-hidden="true">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  )
}
