import { FONT_STACK } from './paperTexture'
import { SITE_NAME } from './site'

const W = 1080
const H = 1920

export interface ShareCardInput {
  /** Cut-out snapshot of the 3D character (transparent background). */
  character: HTMLCanvasElement
  /** The answer paper drawn by drawPaper: typed text or the handwriting image. */
  paper: HTMLCanvasElement
  title: string
}

/** Portrait 1080 x 1920 card: character, answer paper, site name and link. */
export async function buildShareCard({ character, paper, title }: ShareCardInput) {
  await document.fonts.load(`700 48px ${FONT_STACK}`, title)
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#fff4d6')
  bg.addColorStop(1, '#ffd9b0')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  ctx.fillStyle = 'rgba(255, 107, 74, 0.12)'
  for (const [x, y, r] of [
    [120, 260, 90],
    [960, 180, 60],
    [900, 1500, 110],
    [150, 1620, 70],
  ]) {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.fillStyle = '#2b2118'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `700 76px ${FONT_STACK}`
  ctx.fillText(title, W / 2, 170, W - 120)

  // character, fitted into a 900 x 640 area
  const scale = Math.min(900 / character.width, 640 / character.height)
  const cw = character.width * scale
  const ch = character.height * scale
  ctx.drawImage(character, (W - cw) / 2, 270 + (640 - ch) / 2, cw, ch)

  // answer paper, slightly tilted with a soft shadow
  const pw = 920
  const ph = (paper.height / paper.width) * pw
  ctx.save()
  ctx.translate(W / 2, 1300)
  ctx.rotate((-2 * Math.PI) / 180)
  ctx.shadowColor = 'rgba(0, 0, 0, 0.25)'
  ctx.shadowBlur = 36
  ctx.shadowOffsetY = 14
  ctx.drawImage(paper, -pw / 2, -ph / 2, pw, ph)
  ctx.restore()

  ctx.fillStyle = '#2b2118'
  ctx.font = `700 64px ${FONT_STACK}`
  ctx.fillText(SITE_NAME, W / 2, 1720)
  ctx.font = `400 40px ${FONT_STACK}`
  ctx.fillStyle = 'rgba(43, 33, 24, 0.7)'
  ctx.fillText(location.host, W / 2, 1790)
  return canvas
}

const toBlob = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png'),
  )

/** Opens the phone's share sheet with the card, or downloads it where sharing files isn't supported. */
export async function shareCard(card: HTMLCanvasElement, title: string) {
  const file = new File(
    [await toBlob(card)],
    `${SITE_NAME.toLowerCase().replace(/\s+/g, '-')}.png`,
    {
      type: 'image/png',
    },
  )
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title })
    } catch (e) {
      if ((e as DOMException).name !== 'AbortError') throw e // closing the sheet isn't an error
    }
    return 'shared' as const
  }
  const url = URL.createObjectURL(file)
  const a = document.createElement('a')
  a.href = url
  a.download = file.name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
  return 'downloaded' as const
}
