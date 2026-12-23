import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './fonts'
import './i18n'
import { initAudio } from './audio/sound'
import './index.css'
import App from './app/App'
import { useStore } from './store'
import { hydrate, startPersisting } from './store/persist'
import { preloadCharacter } from './three/character/Character'

if (import.meta.env.DEV) (window as unknown as { __store: typeof useStore }).__store = useStore

initAudio()

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  addEventListener('load', () => void navigator.serviceWorker.register('/sw.js'))
}
startPersisting()
void hydrate()
preloadCharacter()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
