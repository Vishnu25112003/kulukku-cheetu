import { Canvas } from '@react-three/fiber'
import { useState, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { useStore } from '../store'
import { useDpr } from '../three/useQuality'
import type { Paper } from '../store/types'
import { AimCamera } from '../three/character/AimCamera'
import { Character } from '../three/character/Character'
import { useCharacterRef } from '../three/character/useCharacterRef'
import { PaperEditor } from '../ui/PaperEditor'
import { GroundShadow, StageLights } from '../three/stage/Stage'
import { PAPER_COLORS } from '../utils/paperColors'

export function WriteScreen() {
  const { t } = useTranslation()
  const dpr = useDpr()
  const papers = useStore((s) => s.papers)
  const removePaper = useStore((s) => s.removePaper)
  const setPhase = useStore((s) => s.setPhase)
  const [, attach] = useCharacterRef('point')
  const [editing, setEditing] = useState<Paper | 'new' | null>(null)
  const enough = papers.length >= 2

  return (
    <main className="write">
      <Canvas
        aria-hidden
        dpr={dpr}
        className="write-canvas"
        camera={{ position: [0, 1.15, 5.2], fov: 40 }}
      >
        <StageLights shadowSize={3} />
        <GroundShadow scale={3} />
        <AimCamera y={1.05} />
        <Character ref={attach} />
      </Canvas>

      <h1>{t('write.title')}</h1>
      {papers.length === 0 && <p>{t('write.hint')}</p>}

      <ul className="paper-list">
        {papers.map((p, i) => (
          <li
            key={p.id}
            className="paper-card"
            // the handmade sheet behind the card takes this tint (see .paper-card::before)
            style={{ '--paper-tint': PAPER_COLORS[i % PAPER_COLORS.length] } as CSSProperties}
          >
            <div className="paper-preview">
              {p.type === 'text' ? p.text : <img src={p.imageData} alt="" />}
            </div>
            <button className="small" onClick={() => setEditing(p)}>
              {t('write.edit')}
            </button>
            <button className="small off" onClick={() => removePaper(p.id)}>
              {t('write.delete')}
            </button>
          </li>
        ))}
      </ul>

      <div className="write-actions">
        <button className="off" onClick={() => setEditing('new')}>{t('write.add')}</button>
        {!enough && papers.length > 0 && <p>{t('write.minTwo')}</p>}
        <button className="big" disabled={!enough} onClick={() => setPhase('machine')}>
          {t('write.continue')}
        </button>
      </div>

      {editing && (
        <PaperEditor
          paper={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </main>
  )
}
