import { ref, watch } from 'vue'

type ThemeMode = 'light' | 'dark'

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

export function useTheme() {
  if (!initialized && typeof window !== 'undefined') {
    initialized = true

    const saved = localStorage.getItem('sikuta-theme')
    if (saved === 'dark' || saved === 'light') {
      themeMode.value = saved
    } else {
      themeMode.value = 'light'
      localStorage.setItem('sikuta-theme', 'light')
    }
    isDark.value = themeMode.value === 'dark'
    applyTheme()

    watch(themeMode, (newMode) => {
      localStorage.setItem('sikuta-theme', newMode)
      isDark.value = newMode === 'dark'
      applyTheme()
    })
  }

  const setTheme = (mode: ThemeMode) => {
    themeMode.value = mode
  }

  const toggleTheme = () => {
    themeMode.value = themeMode.value === 'light' ? 'dark' : 'light'
  }

  return {
    themeMode,
    isDark,
    setTheme,
    toggleTheme
  }
}
