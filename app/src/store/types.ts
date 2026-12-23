export type Language = 'en' | 'ta' | 'hi' | 'te' | 'ml' | 'kn'
export type Phase = 'language' | 'landing' | 'write' | 'machine' | 'result'
export type Quality = 'high' | 'medium' | 'low'

export interface Paper {
  id: string
  type: 'text' | 'handwriting'
  text?: string
  imageData?: string
  inGlobe: boolean
  createdAt: number
}
export type SpinStatus = 'idle' | 'mixing' | 'dropping' | 'done'
