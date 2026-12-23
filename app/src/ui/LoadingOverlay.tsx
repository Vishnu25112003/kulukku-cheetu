import { useProgress } from '@react-three/drei'
import { useTranslation } from 'react-i18next'

/** Progress bar while 3D models (the real character files) load. Hidden when nothing is loading. */
export function LoadingOverlay() {
  const { t } = useTranslation()
  const { active, progress } = useProgress()
  if (!active) return null
  return (
    <div className="loading" role="progressbar" aria-valuenow={Math.round(progress)}>
      <p>{t('loading.text')}</p>
      <div className="loading-bar">
        <div style={{ width: `${progress}%` }} />
      </div>
    </div>
  )
}
