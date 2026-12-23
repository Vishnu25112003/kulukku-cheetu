import i18next from '../i18n'
import { useStore } from '../store'
import type { Language } from '../store/types'
import { getAudioContext, setDucked } from './sound'

/**
 * Voice manager.
 *
 * Source order for a line:
 *  1. A pre-recorded file `public/audio/voice/<lang>/<lineId>.mp3` if one exists. It plays through
 *     Web Audio, so the mouth follows its real loudness. Works offline once cached.
 *  2. The browser's own voice (Web Speech API) if the phone has a voice for the language.
 *     The browser doesn't expose this audio, so the mouth follows the words it reports as it
 *     speaks them (open on vowels, shut on m/b/p and between words). Voices that don't report
 *     words get a generic talking loop.
 *  3. Nothing: the text bubble is always shown by the screens, so the line is still readable.
 */

const SPEECH_LANG: Record<Language, string> = {
  en: 'en-in',
  ta: 'ta-in',
  hi: 'hi-in',
  te: 'te-in',
  ml: 'ml-in',
  kn: 'kn-in',
}

type Active =
  | {
      kind: 'file'
      audio: HTMLAudioElement
      analyser: AnalyserNode
      buffer: Uint8Array<ArrayBuffer>
    }
  | {
      kind: 'speech'
      text: string
      rate: number
      /** the word being spoken (from the voice's boundary events) and when it started */
      word: string
      wordAt: number
      /** true once the voice has reported a word, so word-based lip sync can be used */
      words: boolean
    }
  | null

let active: Active = null
let audioContext: AudioContext | null = null
const fileCache = new Map<string, boolean>()

export interface Line {
  /** i18n key of a fixed line, e.g. `landing.line1`. Also names the audio file. */
  lineId?: string
  /** Literal text (a typed answer). Only the browser voice can read this. */
  text?: string
  language?: Language
}

function voiceAllowed() {
  return useStore.getState().settings.sfx
}

function getContext() {
  return getAudioContext() ?? (audioContext ??= new AudioContext())
}

async function fileExists(url: string): Promise<boolean> {
  const cached = fileCache.get(url)
  if (cached !== undefined) return cached
  const ok = await fetch(url)
    // dev servers answer unknown paths with index.html, so check the type too
    .then((res) => res.ok && (res.headers.get('content-type') ?? '').startsWith('audio'))
    .catch(() => false)
  fileCache.set(url, ok)
  return ok
}

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  const now = speechSynthesis.getVoices()
  if (now.length > 0) return Promise.resolve(now)
  return new Promise((resolve) => {
    const done = () => resolve(speechSynthesis.getVoices())
    speechSynthesis.addEventListener('voiceschanged', done, { once: true })
    setTimeout(done, 1000)
  })
}

export async function findVoice(language: Language): Promise<SpeechSynthesisVoice | null> {
  if (typeof speechSynthesis === 'undefined') return null
  const voices = await loadVoices()
  const norm = (v: SpeechSynthesisVoice) => v.lang.toLowerCase().replace('_', '-')
  return (
    voices.find((v) => norm(v) === SPEECH_LANG[language]) ??
    voices.find((v) => norm(v).startsWith(language)) ??
    null
  )
}

function playFile(url: string): Promise<void> {
  return new Promise((resolve) => {
    const ctx = getContext()
    const audio = new Audio(url)
    const analyser = ctx.createAnalyser()
    analyser.fftSize = 512
    ctx.createMediaElementSource(audio).connect(analyser)
    analyser.connect(ctx.destination)
    const me: Active = { kind: 'file', audio, analyser, buffer: new Uint8Array(analyser.fftSize) }
    const finish = () => {
      if (active === me) {
        active = null
        setDucked(false)
      }
      resolve()
    }
    audio.onended = finish
    audio.onerror = finish
    active = me
    setDucked(true)
    void ctx
      .resume()
      .then(() => audio.play())
      .catch(finish)
  })
}

function speakWithBrowserVoice(text: string, voice: SpeechSynthesisVoice): Promise<void> {
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text)
    u.voice = voice
    u.lang = voice.lang
    u.rate = 0.95
    u.pitch = 1.1
    const me: Active = { kind: 'speech', text, rate: u.rate, word: '', wordAt: 0, words: false }
    u.onboundary = (e) => {
      if (e.name && e.name !== 'word') return
      const rest = text.slice(e.charIndex)
      me.word = e.charLength ? rest.slice(0, e.charLength) : (rest.match(/^\S+/)?.[0] ?? '')
      me.wordAt = performance.now()
      me.words = true
    }
    const finish = () => {
      if (active === me) {
        active = null
        setDucked(false)
      }
      resolve()
    }
    u.onend = finish
    u.onerror = finish
    speechSynthesis.cancel()
    active = me
    setDucked(true)
    speechSynthesis.speak(u)
  })
}

/** Stops whatever is being said. */
export function stopSpeaking() {
  if (active?.kind === 'file') active.audio.pause()
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel()
  active = null
  setDucked(false)
}

/**
 * Says a line. Resolves when it has finished, or straight away if nothing can be voiced
 * (sound off, no voice for the language), so callers can chain lines safely.
 */
export async function speak(line: Line): Promise<void> {
  if (!voiceAllowed()) return
  stopSpeaking()
  const language = line.language ?? useStore.getState().language ?? 'en'

  if (line.lineId) {
    const url = `/audio/voice/${language}/${line.lineId}.mp3`
    if (await fileExists(url)) return playFile(url)
  }
  const text = line.text ?? (line.lineId ? i18next.t(line.lineId, { lng: language }) : '')
  if (!text) return
  const voice = await findVoice(language)
  if (!voice) return
  return speakWithBrowserVoice(text, voice)
}

/** Mouth opening 0..1 for the current speech, for lip sync. */
export function getMouthLevel(now = performance.now()): number {
  if (active?.kind === 'file') {
    active.analyser.getByteTimeDomainData(active.buffer)
    let sum = 0
    for (const v of active.buffer) sum += ((v - 128) / 128) ** 2
    return Math.min(1, Math.sqrt(sum / active.buffer.length) * 4)
  }
  if (active?.kind === 'speech') {
    if (active.words) return wordMouth(active.word, (now - active.wordAt) * active.rate)
    // generic talking loop: uneven open/close so it doesn't look mechanical
    return 0.2 + 0.6 * (0.5 + 0.5 * Math.sin(now / 65 + Math.sin(now / 230) * 3))
  }
  return 0
}

/** Rough time a voice spends on one letter, at rate 1. */
const MS_PER_CHAR = 75
const VOWELS = /[aeiouyàáâãäåèéêëìíîïòóôõöùúûü]/i
const LIP_CLOSERS = /[mbp]/i
/** Vowel letters and vowel signs in the Indian scripts the app supports. */
// (code point ranges rather than regexes: vowel signs are combining marks)
const INDIC_VOWEL: [number, number][] = [
  [0x0904, 0x0914],
  [0x093e, 0x094c], // Devanagari
  [0x0b85, 0x0b94],
  [0x0bbe, 0x0bcc], // Tamil
  [0x0c05, 0x0c14],
  [0x0c3e, 0x0c4c], // Telugu
  [0x0c85, 0x0c94],
  [0x0cbe, 0x0ccc], // Kannada
  [0x0d05, 0x0d14],
  [0x0d3e, 0x0d4c], // Malayalam
]
/** p/ph/b/bh/m in the same scripts (Tamil has only p and m). */
const INDIC_LIP: [number, number][] = [
  [0x092a, 0x092e],
  [0x0baa, 0x0baa],
  [0x0bae, 0x0bae],
  [0x0c2a, 0x0c2e],
  [0x0caa, 0x0cae],
  [0x0d2a, 0x0d2e],
]
const inRanges = (c: string, ranges: [number, number][]) => {
  const code = c.codePointAt(0) ?? 0
  return ranges.some(([a, b]) => code >= a && code <= b)
}

/** Mouth opening while saying `word`, `elapsed` ms after the voice started it. */
function wordMouth(word: string, elapsed: number): number {
  const chars = [...word]
  const i = Math.floor(elapsed / MS_PER_CHAR)
  if (chars.length === 0 || i >= chars.length) return 0 // between words
  const c = chars[i]
  // a little movement within each letter so long vowels don't freeze
  const wobble = 0.85 + 0.15 * Math.sin(elapsed / 40)
  if (VOWELS.test(c) || inRanges(c, INDIC_VOWEL)) return 0.9 * wobble
  if (LIP_CLOSERS.test(c) || inRanges(c, INDIC_LIP)) return 0.05
  if (/[\s\p{P}]/u.test(c)) return 0
  return 0.4 * wobble
}
