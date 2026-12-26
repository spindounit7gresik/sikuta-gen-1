import { ref } from 'vue'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const deferredPrompt = ref<BeforeInstallPromptEvent | null>(null)
const isStandalone = ref(false)
let initialized = false

export function usePwa() {
  if (import.meta.client && !initialized) {
    initialized = true
    isStandalone.value =
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean((window.navigator as unknown as { standalone?: boolean }).standalone)

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault()
      deferredPrompt.value = e as BeforeInstallPromptEvent
    })

    window.addEventListener('appinstalled', () => {
      deferredPrompt.value = null
      isStandalone.value = true
    })
  }

  const promptInstall = async (): Promise<'installed' | 'dismissed' | 'manual'> => {
    if (!deferredPrompt.value) {
      return 'manual'
    }
    await deferredPrompt.value.prompt()
    const choice = await deferredPrompt.value.userChoice
    deferredPrompt.value = null
    return choice.outcome === 'accepted' ? 'installed' : 'dismissed'
  }

  return {
    deferredPrompt,
    isStandalone,
    promptInstall
  }
}
