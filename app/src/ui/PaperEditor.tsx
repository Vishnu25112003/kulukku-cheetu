import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { sfx } from '../audio/sound'
import { useStore } from '../store'
import type { Paper } from '../store/types'
import { HandwritingCanvas, type HandwritingHandle } from './HandwritingCanvas'

export const MAX_TEXT_LENGTH = 60

export function PaperEditor({ paper, onClose }: { paper?: Paper; onClose: () => void }) {
  const { t } = useTranslation()
  const addPaper = useStore((s) => s.addPaper)
  const updatePaper = useStore((s) => s.updatePaper)
  const [mode, setMode] = useState<'type' | 'draw'>(paper?.type === 'handwriting' ? 'draw' : 'type')
  const [text, setText] = useState(paper?.text ?? '')
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen')
  const [hasInk, setHasInk] = useState(false)
  const canvas = useRef<HandwritingHandle>(null)

  const canSave = mode === 'type' ? text.trim().length > 0 : hasInk

  const save = () => {
    if (mode === 'type') {
      const fields = { type: 'text' as const, text: text.trim(), imageData: undefined }
      if (paper) updatePaper(paper.id, fields)
      else addPaper(fields)
    } else {
      const imageData = canvas.current?.toDataURL()
      if (!imageData) return
      const fields = { type: 'handwriting' as const, imageData, text: undefined }
      if (paper) updatePaper(paper.id, fields)
      else addPaper(fields)
    }
    sfx.fold()
    onClose()
  }

  return (
    <div className="modal" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="seg">
          <button className={mode === 'type' ? '' : 'off'} onClick={() => setMode('type')}>
            {t('write.type')}
          </button>
          <button className={mode === 'draw' ? '' : 'off'} onClick={() => setMode('draw')}>
            {t('write.draw')}
          </button>
        </div>

        {mode === 'type' ? (
          <textarea
            className="paper-input"
            autoFocus
            maxLength={MAX_TEXT_LENGTH}
            value={text}
            placeholder={t('write.placeholder')}
            onChange={(e) => setText(e.target.value)}
          />
        ) : (
          <>
            <HandwritingCanvas
              ref={canvas}
              tool={tool}
              initial={paper?.type === 'handwriting' ? paper.imageData : undefined}
              onInk={setHasInk}
            />
            <div className="seg">
              <button className={tool === 'pen' ? '' : 'off'} onClick={() => setTool('pen')}>
                {t('write.pen')}
              </button>
              <button className={tool === 'eraser' ? '' : 'off'} onClick={() => setTool('eraser')}>
                {t('write.eraser')}
              </button>
              <button className="off" onClick={() => canvas.current?.clear()}>
                {t('write.clear')}
              </button>
            </div>
          </>
        )}

        <div className="seg">
          <button className="off" onClick={onClose}>
            {t('write.cancel')}
          </button>
          <button disabled={!canSave} onClick={save}>
            {t('write.save')}
          </button>
        </div>
      </div>
    </div>
  )
}
