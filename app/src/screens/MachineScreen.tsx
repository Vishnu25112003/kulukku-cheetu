import { Canvas } from '@react-three/fiber'
import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { sfx } from '../audio/sound'
import { speak, stopSpeaking } from '../audio/voice'
import { useStore } from '../store'
import { useDpr } from '../three/useQuality'
import { AimCamera } from '../three/character/AimCamera'
import { Character } from '../three/character/Character'
import { useLipSync } from '../three/character/lipSync'
import { useCharacterRef } from '../three/character/useCharacterRef'
import { SOFT_WARNING_COUNT } from '../three/machine/constants'
import { MachineScene } from '../three/machine/MachineScene'
import { useShake } from '../utils/shake'
import { StageLights } from '../three/stage/Stage'

export function MachineScreen() {
  const { t } = useTranslation()
  const dpr = useDpr()
  const setPhase = useStore((s) => s.setPhase)
  const inGlobe = useStore((s) => s.papers.filter((p) => p.inGlobe).length)
  const waiting = useStore((s) => s.papers.filter((p) => !p.inGlobe).length)
  const spin = useStore((s) => s.spin)
  const [character, attach] = useCharacterRef('point')
  useLipSync(character)
  // arriving from a result (spin again / elimination): the character says so
  const [again] = useState(() => useStore.getState().resultId !== null)

  useEffect(() => {
    useStore.getState().resetSpin()
    if (again) void speak({ lineId: 'reactions.again' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    character.current?.play(
      spin === 'mixing' || spin === 'dropping' ? 'think' : spin === 'done' ? 'excited' : 'point',
    )
    if (spin === 'mixing') void speak({ lineId: 'reactions.spin' })
    if (spin === 'done') void speak({ lineId: 'reactions.drop' })
  }, [character, spin])

  useEffect(() => () => stopSpeaking(), [])

  const shake = useShake(useCallback(() => useStore.getState().requestSpin(), []))
  const ready = inGlobe >= 2
  const busy = spin !== 'idle'

  const bubble =
    spin === 'mixing' || spin === 'dropping'
      ? t('reactions.spin')
      : spin === 'done'
        ? t('reactions.drop')
        : again && ready
          ? t('reactions.again')
          : !ready
            ? t('machine.dragHint')
            : shake.state === 'unsupported'
              ? t('machine.spinHintKnob')
              : t('machine.spinHint')

  return (
    <main className="machine">
      <div className="machine-guide">
        <Canvas
          aria-hidden
          dpr={dpr}
          className="guide-canvas"
          camera={{ position: [0, 1.6, 2.4], fov: 40 }}
        >
          <StageLights shadowSize={3} />
          <AimCamera y={1.55} />
          <Character ref={attach} />
        </Canvas>
        <div className="hint">{bubble}</div>
      </div>
      <Canvas
        aria-hidden
        dpr={dpr}
        className="machine-canvas"
        shadows="percentage"
        camera={{ position: [0, 2, 10], fov: 40 }}
        style={{ touchAction: 'none' }}
      >
        <MachineScene />
      </Canvas>
      <div className="machine-footer">
        {inGlobe >= SOFT_WARNING_COUNT ? (
          <p>{t('warnings.crowded')}</p>
        ) : (
          !ready && <p>{t('machine.needTwo')}</p>
        )}
        {ready && !busy && shake.state === 'needs-permission' && (
          <div className="seg">
            <p>{t('machine.shakePrompt')}</p>
            <button onClick={shake.request}>{t('machine.allow')}</button>
          </div>
        )}
        {!busy && (waiting > 0 || ready) && (
          <div className="seg">
            {waiting > 0 && (
              <button
                onClick={() => {
                  const { papers, setInGlobe } = useStore.getState()
                  papers.filter((p) => !p.inGlobe).forEach((p) => setInGlobe(p.id, true))
                  sfx.dropIn()
                }}
              >
                {t('machine.addAll')}
              </button>
            )}
            {ready && (
              <button onClick={() => useStore.getState().requestSpin()}>{t('machine.spin')}</button>
            )}
          </div>
        )}
        <button className="off" disabled={busy} onClick={() => setPhase('write')}>
          {t('machine.back')}
        </button>
      </div>
    </main>
  )
}
