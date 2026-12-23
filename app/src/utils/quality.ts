import type { Quality } from '../store/types'

/** Pure data and detection, so the headless fairness test can import it too. */
export interface QualitySettings {
  /** Multiplier on the device pixel ratio (render resolution). */
  dprScale: number
  /** Physics step in seconds. */
  physicsStep: number
  /** Width/height segments of the collision shell. */
  shellSegments: [number, number]
  /** Width/height segments of the glass you see. */
  glassSegments: [number, number]
  glass: 'physical' | 'standard' | 'basic'
  /** Above this many papers in the globe, papers get cheaper physics and visuals. */
  simplePapersAbove: number
}

export const QUALITY: Record<Quality, QualitySettings> = {
  high: {
    dprScale: 1,
    physicsStep: 1 / 60,
    shellSegments: [32, 24],
    glassSegments: [48, 32],
    glass: 'physical',
    simplePapersAbove: 30,
  },
  medium: {
    dprScale: 0.75,
    physicsStep: 1 / 60,
    shellSegments: [28, 20],
    glassSegments: [36, 24],
    glass: 'standard',
    simplePapersAbove: 20,
  },
  low: {
    dprScale: 0.5,
    physicsStep: 1 / 30,
    shellSegments: [20, 14],
    glassSegments: [24, 16],
    glass: 'basic',
    simplePapersAbove: 12,
  },
}

export const NEXT_LOWER: Record<Quality, Quality | null> = {
  high: 'medium',
  medium: 'low',
  low: null,
}

const KEY = 'chitpick.quality'

function gpuName(): string {
  try {
    const gl = document.createElement('canvas').getContext('webgl')
    const info = gl?.getExtension('WEBGL_debug_renderer_info')
    return info ? String(gl!.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''
  } catch {
    return ''
  }
}

/** First guess from what the browser tells us about the device. */
export function detectQuality(): Quality {
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory
  const cores = navigator.hardwareConcurrency
  const gpu = gpuName()
  if (/swiftshader|llvmpipe|software|basic render/i.test(gpu)) return 'low'
  if ((memory !== undefined && memory <= 2) || (cores !== undefined && cores <= 2)) return 'low'
  if (/mali-(4|t)|adreno \(tm\) [2-4]\d\d|powervr/i.test(gpu)) return 'medium'
  if ((memory !== undefined && memory <= 4) || (cores !== undefined && cores <= 4)) return 'medium'
  return 'high'
}

/** A level saved earlier because the frame rate made the app step down. */
export function loadQuality(): Quality | null {
  try {
    const saved = localStorage.getItem(KEY)
    return saved === 'high' || saved === 'medium' || saved === 'low' ? saved : null
  } catch {
    return null
  }
}

export function saveQuality(quality: Quality) {
  try {
    localStorage.setItem(KEY, quality)
  } catch {
    // storage unavailable; the level just won't be remembered
  }
}
