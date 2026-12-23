import { Canvas } from '@react-three/fiber'
import { Suspense, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { speak, stopSpeaking } from '../audio/voice'
import { useStore } from '../store'
import { QualityWatcher } from '../three/QualityWatcher'
import { useDpr } from '../three/useQuality'
import { AimCamera } from '../three/character/AimCamera'
import { Character } from '../three/character/Character'
import { useLipSync } from '../three/character/lipSync'
import { useCharacterRef } from '../three/character/useCharacterRef'
import { TextBubble } from '../ui/TextBubble'
import { useInstall } from '../utils/install'
import { Counter, GroundShadow, StageLights } from '../three/stage/Stage'

const LINES = ['landing.line1', 'landing.line2', 'landing.line3'] as const

export function LandingScreen() {
  const { t } = useTranslation()
  const dpr = useDpr()
  const setPhase = useStore((s) => s.setPhase)
  const [character, attach] = useCharacterRef('wave')
  const speech = useRef<Promise<void>>(Promise.resolve())
  // Browsers block audio until a tap; skip the gate if the user has already interacted.
  const [started, setStarted] = useState(() => navigator.userActivation?.hasBeenActive ?? false)
  const [line, setLine] = useState(0)
  useLipSync(character)
  const install = useInstall()

  useEffect(() => {
    const id = setTimeout(() => character.current?.play('talk'), 1500)
    return () => clearTimeout(id)
  }, [character])

  useEffect(() => () => stopSpeaking(), [])

  useEffect(() => {
    if (started) speech.current = speak({ lineId: LINES[line] })
  }, [started, line])

  // move on once the line is typed out and (if there is a voice) spoken
  const onLineDone = () => {
    void speech.current.then(() => {
      character.current?.play('idle')
      if (line < LINES.length - 1) {
        setTimeout(() => {
          setLine((l) => l + 1)
          character.current?.play('talk')
        }, 700)
      }
    })
  }

  return (
    <main className="landing">
      <Canvas
        aria-hidden
        dpr={dpr}
        className="landing-canvas"
        shadows="percentage"
        camera={{ position: [0, 1.3, 5], fov: 40 }}
      >
        <StageLights shadowSize={3} />
        <Suspense fallback={null}>
          <Counter front={8} />
        </Suspense>
        <GroundShadow scale={3} />
        <QualityWatcher />
        <AimCamera y={1.05} />
        <Character ref={attach} />
      </Canvas>
      {started ? (
        <TextBubble key={line} text={t(LINES[line])} onDone={onLineDone} />
      ) : (
        <button className="tap-overlay" onClick={() => setStarted(true)}>
          {t('landing.tap')}
        </button>
      )}
      <div className="landing-actions">
        <button className="big" onClick={() => setPhase('write')}>
          {t('landing.start')}
        </button>
        {line < LINES.length - 1 && (
          <button className="link" onClick={() => setPhase('write')}>
            {t('landing.skip')}
          </button>
        )}
        {install.canInstall && (
          <button className="link" onClick={() => void install.install()}>
            {t('install.button')}
          </button>
        )}
        {install.showIosHint && <p className="install-hint">{t('install.ios')}</p>}
      </div>
    </main>
  )
}
