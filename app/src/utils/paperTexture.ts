import type { Paper } from '../store/types'

const W = 1024
const H = 680
const MARGIN = 100
export const FONT_STACK =
  "'Noto Sans', 'Noto Sans Tamil', 'Noto Sans Devanagari', 'Noto Sans Telugu', 'Noto Sans Malayalam', 'Noto Sans Kannada', system-ui, sans-serif"

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width <= maxWidth) line = test
    else {
      if (line) lines.push(line)
      line = word
    }
  }
  if (line) lines.push(line)
  return lines
}

/** Largest font size at which the wrapped text fits the box. */
function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxHeight: number) {
  let size = 118
  let lines: string[] = []
  for (; size >= 24; size -= 4) {
    ctx.font = `600 ${size}px ${FONT_STACK}`
    lines = wrap(ctx, text, maxWidth)
    const fits =
      lines.length * size * 1.35 <= maxHeight &&
      lines.every((l) => ctx.measureText(l).width <= maxWidth)
    if (fits) break
  }
  return { size, lines }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

export const HANDMADE_PAPER_URL = '/textures/handmade-paper.jpg'
/** How far the torn edge reaches into the sheet, in canvas pixels. */
const DECKLE = 26

/** Outline of a sheet with torn (deckled) edges: a jittered walk along each side. */
function deckledPath(ctx: CanvasRenderingContext2D, rand: () => number) {
  const step = 7
  const pts: [number, number][] = []
  let d = DECKLE / 2
  const nudge = () => {
    d = Math.min(DECKLE, Math.max(4, d + (rand() - 0.5) * 9))
    return d + (rand() - 0.5) * 3 // fine fibre fray on top of the slow wander
  }
  for (let x = 0; x <= W; x += step) pts.push([x, nudge()])
  for (let y = 0; y <= H; y += step) pts.push([W - nudge(), y])
  for (let x = W; x >= 0; x -= step) pts.push([x, H - nudge()])
  for (let y = H; y >= 0; y -= step) pts.push([nudge(), y])
  ctx.beginPath()
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.closePath()
}

/**
 * Draws a sheet of handmade cotton paper (tinted by `color`, torn edges, transparent outside) with
 * the paper's answer on it: typed text or handwriting. Pass `null` for a blank sheet (the back).
 */
export async function drawPaper(paper: Paper | null, color: string): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  // same tear for a given answer, so the front and the share card match
  let seed =
    1 + [...(paper?.id ?? 'blank')].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 2147483646, 7)
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647

  const texture = await loadImage(HANDMADE_PAPER_URL)
  deckledPath(ctx, rand)
  ctx.save()
  ctx.clip()
  ctx.fillStyle = color
  ctx.fillRect(0, 0, W, H)
  ctx.globalCompositeOperation = 'multiply'
  ctx.drawImage(texture, 0, 0, W, W)
  ctx.restore()
  // the torn rim is thinner, so it lets a little more light through
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'
  ctx.lineWidth = 3
  ctx.stroke()
  if (!paper) return canvas

  ctx.fillStyle = '#35302b'
  if (paper.type === 'text' && paper.text) {
    await document.fonts.load(`600 48px ${FONT_STACK}`, paper.text)
    const { size, lines } = fitText(ctx, paper.text, W - MARGIN * 2, H - MARGIN * 2)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const lineHeight = size * 1.35
    const top = H / 2 - (lines.length * lineHeight) / 2 + lineHeight / 2
    lines.forEach((l, i) => ctx.fillText(l, W / 2, top + i * lineHeight))
  } else if (paper.imageData) {
    const img = await loadImage(paper.imageData)
    const scale = Math.min((W - MARGIN * 2) / img.width, (H - MARGIN * 2) / img.height)
    const w = img.width * scale
    const h = img.height * scale
    ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h)
  }
  return canvas
}
