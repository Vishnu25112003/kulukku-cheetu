import { useEffect, useState } from 'react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
}

/** "Install app" support: Chrome/Android prompt, or a how-to hint on iPhone (no prompt there). */
export function useInstall() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null)

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault()
      setDeferred(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    return () => window.removeEventListener('beforeinstallprompt', onPrompt)
  }, [])

  const standalone =
    matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  const showIosHint = /iphone|ipad|ipod/i.test(navigator.userAgent) && !standalone

  return {
    canInstall: deferred !== null,
    showIosHint,
    install: async () => {
      await deferred?.prompt()
      setDeferred(null)
    },
  }
}
