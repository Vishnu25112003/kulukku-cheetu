import { useEffect, useImperativeHandle, useRef, type Ref } from 'react'

export interface HandwritingHandle {
  toDataURL: () => string | null
  clear: () => void
}

const W = 300
const H = 200

export function HandwritingCanvas({
  ref,
  tool,
  initial,
  onInk,
}: {
  ref?: Ref<HandwritingHandle>
  tool: 'pen' | 'eraser'
  initial?: string
  onInk?: (hasInk: boolean) => void
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const hasInk = useRef(false)

  const ctx = () => canvas.current!.getContext('2d')!

  useEffect(() => {
    const c = canvas.current!
    const dpr = window.devicePixelRatio || 1
    c.width = W * dpr
    c.height = H * dpr
    ctx().scale(dpr, dpr)
    if (initial) {
      const img = new Image()
      img.onload = () => {
        ctx().drawImage(img, 0, 0, W, H)
        hasInk.current = true
        onInk?.(true)
      }
      img.src = initial
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useImperativeHandle(ref, () => ({
    toDataURL: () => (hasInk.current ? canvas.current!.toDataURL('image/png') : null),
    clear: () => {
      ctx().clearRect(0, 0, W, H)
      hasInk.current = false
      onInk?.(false)
    },
  }))

  const pos = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H }
  }

  const start = (e: React.PointerEvent) => {
    canvas.current!.setPointerCapture(e.pointerId)
    drawing.current = true
    const c = ctx()
    const { x, y } = pos(e)
    c.globalCompositeOperation = tool === 'pen' ? 'source-over' : 'destination-out'
    c.strokeStyle = '#2b2118'
    c.lineWidth = tool === 'pen' ? 3 : 18
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x + 0.01, y)
    c.stroke()
    if (tool === 'pen' && !hasInk.current) {
      hasInk.current = true
      onInk?.(true)
    }
  }

  const move = (e: React.PointerEvent) => {
    if (!drawing.current) return
    const { x, y } = pos(e)
    const c = ctx()
    c.lineTo(x, y)
    c.stroke()
  }

  return (
    <canvas
      ref={canvas}
      className="hand-canvas"
      style={{ aspectRatio: `${W} / ${H}` }}
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={() => (drawing.current = false)}
      onPointerCancel={() => (drawing.current = false)}
    />
  )
}
