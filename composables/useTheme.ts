import { ref, watch } from 'vue'

type ThemeMode = 'light' | 'dark'

const themeMode = ref<ThemeMode>('light')
const isDark = ref(false)

let initialized = false

function applyTheme() {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  // Disable CSS transitions for 1 frame to prevent Firefox from sticking inline `var(--...)`
  // border-color and text color to the previous theme's values during dark/light toggle.
  root.classList.add('theme-switching')
  if (isDark.value) {
    root.classList.add('dark')
    root.style.colorScheme = 'dark'
  } else {
    root.classList.remove('dark')
    root.style.colorScheme = 'light'
  }
  // Force synchronous style flush so all CSS custom properties repaint immediately
  void root.offsetHeight
  requestAnimationFrame(() => {
    root.classList.remove('theme-switching')
  })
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
