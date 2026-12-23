import { Canvas, useFrame } from '@react-three/fiber'
import { Suspense, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { MathUtils, type Group, type PerspectiveCamera } from 'three'
import { sfx } from '../audio/sound'
import { speak, stopSpeaking } from '../audio/voice'
import { useStore } from '../store'
import { QualityWatcher } from '../three/QualityWatcher'
import { useDpr } from '../three/useQuality'
import { Character } from '../three/character/Character'
import { CharacterSnapshot, type CaptureFn } from '../three/character/CharacterSnapshot'
import { useLipSync } from '../three/character/lipSync'
import { useCharacterRef } from '../three/character/useCharacterRef'
import { REVEAL_SECONDS, RISE, RevealPaper } from '../three/papers/RevealPaper'
import { TextBubble } from '../ui/TextBubble'
import { PAPER_COLORS } from '../utils/paperColors'
import { drawPaper } from '../utils/paperTexture'
import { buildShareCard, shareCard } from '../utils/shareCard'
import { Counter, GroundShadow, StageLights } from '../three/stage/Stage'

/** Eases the camera in from a wide shot to the reveal framing. */
function RevealRig() {
  useFrame(({ camera: cam }, dt) => {
    const camera = cam as PerspectiveCamera
    camera.rotation.set(0, 0, 0)
    const k = 1 - Math.exp(-2.5 * dt)
    camera.position.y = MathUtils.lerp(camera.position.y, 2.1, k)
    camera.position.z = MathUtils.lerp(camera.position.z, 7, k)
  })
  return null
}

/** Remounted (via key) for every result so each one gets its own reveal. */
function ResultView() {
  const { t } = useTranslation()
  const dpr = useDpr(1)
  const paper = useStore((s) => s.papers.find((p) => p.id === s.resultId))
  const index = useStore((s) => s.papers.findIndex((p) => p.id === s.resultId))
  const paperCount = useStore((s) => s.papers.length)
  const setPhase = useStore((s) => s.setPhase)
  const setResult = useStore((s) => s.setResult)
  const removePaper = useStore((s) => s.removePaper)
  const clearPapers = useStore((s) => s.clearPapers)
  const resetSpin = useStore((s) => s.resetSpin)
  const [character, attach] = useCharacterRef('excited')
  const characterGroup = useRef<Group>(null)
  const capture = useRef<CaptureFn | null>(null)
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null)
  const [unfolded, setUnfolded] = useState(false)
  const [done, setDone] = useState(false)
  const [sharing, setSharing] = useState(false)
  const color = PAPER_COLORS[Math.max(0, index) % PAPER_COLORS.length]
  // last paper left after eliminating the others: announced as the final answer
  const final = paperCount === 1
  useLipSync(character)

  useEffect(() => {
    let cancelled = false
    if (paper) {
      void drawPaper(paper, color).then((c) => {
        if (!cancelled) setCanvas(c)
      })
    }
    return () => {
      cancelled = true
    }
  }, [paper, color])

  useEffect(() => {
    const unfoldSound = setTimeout(sfx.unfold, RISE * 1000)
    const id = setTimeout(() => setUnfolded(true), REVEAL_SECONDS * 1000 + 100)
    return () => {
      clearTimeout(unfoldSound)
      clearTimeout(id)
    }
  }, [])

  useEffect(() => {
    character.current?.play(unfolded ? (final ? 'celebrate' : 'talk') : 'excited')
    if (unfolded && final) sfx.celebrate()
  }, [character, unfolded, final])

  // typed answers are read out after a short lead-in; handwriting gets the general line
  useEffect(() => {
    if (!unfolded) return
    void (async () => {
      if (final) await speak({ lineId: 'result.final' })
      if (paper?.type === 'text' && paper.text) {
        if (!final) await speak({ lineId: 'reactions.reveal' })
        await speak({ text: paper.text })
      } else if (!final) {
        await speak({ lineId: 'result.answer' })
      }
    })()
  }, [unfolded, paper, final])

  useEffect(() => () => stopSpeaking(), [])

  const bubble = final
    ? t('result.final')
    : paper?.type === 'text' && paper.text
      ? paper.text
      : t('result.answer')

  const spinAgain = () => setPhase('machine')

  const removeAndSpin = () => {
    if (!paper) return
    const remaining = useStore.getState().papers.filter((p) => p.id !== paper.id)
    removePaper(paper.id)
    if (remaining.length === 1)
      setResult(remaining[0].id) // nothing left to spin
    else setPhase('machine')
  }

  const startFresh = () => {
    clearPapers()
    resetSpin()
    setPhase('write')
  }

  const share = async () => {
    const characterImage = capture.current?.()
    if (!characterImage || !canvas) return
    setSharing(true)
    try {
      const title = final ? t('result.final') : t('share.title')
      const card = await buildShareCard({ character: characterImage, paper: canvas, title })
      await shareCard(card, title)
    } finally {
      setSharing(false)
    }
  }

  return (
    <main className="result">
      <Canvas
        aria-hidden
        dpr={dpr}
        className="result-canvas"
        shadows="percentage"
        gl={{ preserveDrawingBuffer: true }}
        camera={{ position: [0, 2.6, 10], fov: 40 }}
      >
        <StageLights />
        <Suspense fallback={null}>
          <Counter y={1.5} front={0.7} />
        </Suspense>
        <GroundShadow y={1.5} scale={2.5} />
        <QualityWatcher />
        <RevealRig />
        <group ref={characterGroup} position={[0, 1.5, 0]} scale={0.62}>
          <Character ref={attach} />
        </group>
        <CharacterSnapshot target={characterGroup} captureRef={capture} />
        {canvas && <RevealPaper canvas={canvas} color={color} />}
      </Canvas>
      {unfolded && (
        <TextBubble
          text={bubble}
          onDone={() => {
            character.current?.play(final ? 'celebrate' : 'idle')
            setDone(true)
          }}
        />
      )}
      {done && (
        <div className="result-actions">
          {!final && <button onClick={spinAgain}>{t('result.spinAgain')}</button>}
          {!final && <button onClick={removeAndSpin}>{t('result.removeAndSpin')}</button>}
          <button className="off" onClick={startFresh}>
            {t('result.startFresh')}
          </button>
          <button className="off" disabled={sharing} onClick={() => void share()}>
            {t('result.share')}
          </button>
        </div>
      )}
    </main>
  )
}

export function ResultScreen() {
  const resultId = useStore((s) => s.resultId)
  return <ResultView key={resultId ?? 'none'} />
}
