export const ANIMATIONS = [
  'idle',
  'wave',
  'talk',
  'point',
  'excited',
  'think',
  'celebrate',
] as const
export type AnimationName = (typeof ANIMATIONS)[number]

export interface CharacterHandle {
  play: (name: AnimationName) => void
  /** 0 = closed, 1 = fully open */
  setMouthOpen: (value: number) => void
}

/**
 * The character model files in public/models (feet at y=0, facing +Z, about 2.1 units tall).
 * Set to null to use the procedural placeholder instead.
 */
export const CHARACTER_MODELS: { high: string; low: string } | null = {
  high: '/models/character-high.glb',
  low: '/models/character-low.glb',
}
