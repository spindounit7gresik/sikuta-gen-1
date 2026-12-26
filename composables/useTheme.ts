import { ref, watch, onMounted } from 'vue'

type ThemeMode = 'light' | 'dark' | 'system'

const themeMode = ref<ThemeMode>('light')
const isDark = ref(false)

let initialized = false

function applyTheme() {
  if (typeof document === 'undefined') return
  if (isDark.value) {
    document.documentElement.classList.add('dark')
  } else {
    document.documentElement.classList.remove('dark')
  }
}

function resolveTheme(mode: ThemeMode): boolean {
  if (mode === 'dark') return true
  if (mode === 'light') return false
  // system
  if (typeof window !== 'undefined') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  }
  return false
}

export function useTheme() {
  if (!initialized && typeof window !== 'undefined') {
    initialized = true

    // Load saved preference
    const saved = localStorage.getItem('sikuta-theme') as ThemeMode | null
    if (saved && ['light', 'dark', 'system'].includes(saved)) {
      themeMode.value = saved
    }
    isDark.value = resolveTheme(themeMode.value)
    applyTheme()

    // Listen to system preference changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    mediaQuery.addEventListener('change', (e) => {
      if (themeMode.value === 'system') {
        isDark.value = e.matches
        applyTheme()
      }
    })

    // Watch for mode changes
    watch(themeMode, (newMode) => {
      localStorage.setItem('sikuta-theme', newMode)
      isDark.value = resolveTheme(newMode)
      applyTheme()
    })
  }

  const setTheme = (mode: ThemeMode) => {
    themeMode.value = mode
  }

  const toggleTheme = () => {
    if (themeMode.value === 'light') {
      themeMode.value = 'dark'
    } else if (themeMode.value === 'dark') {
      themeMode.value = 'system'
    } else {
      themeMode.value = 'light'
    }
  }

  return {
    themeMode,
    isDark,
    setTheme,
    toggleTheme
  }
}
