import { useStore } from '../store'
import { QUALITY } from '../utils/quality'

export function useQuality() {
  const quality = useStore((s) => s.quality)
  return { quality, ...QUALITY[quality] }
}

/** Device pixel ratio for <Canvas dpr>, scaled by the quality level. */
export function useDpr(min = 0) {
  const { dprScale } = useQuality()
  return Math.max(min, Math.min(window.devicePixelRatio || 1, 2) * dprScale)
}
