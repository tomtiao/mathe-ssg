import type { PracticeOptions, PracticeTheme } from '#shared/types'

const storageKey = 'options'
const VALID_THEMES: readonly PracticeTheme[] = ['system', 'light', 'dark']
let mediaQuery: MediaQueryList | null = null
let mediaListenerAttached = false

export const defaultPracticeOptions = (): PracticeOptions => ({
  showAnswer: false,
  markAnswer: false,
  autoExpandOnWrong: false,
  imgScale: 1,
  theme: 'system'
})

function isValidTheme(value: unknown): value is PracticeTheme {
  return typeof value === 'string' && VALID_THEMES.includes(value as PracticeTheme)
}

function resolveTheme(theme: PracticeTheme): 'light' | 'dark' {
  if (theme === 'dark' || theme === 'light') {
    return theme
  }
  if (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark'
  }
  return 'light'
}

export function applyTheme(theme: PracticeTheme): void {
  if (typeof document === 'undefined') {
    return
  }
  document.documentElement.dataset.theme = resolveTheme(theme)
}

export function usePracticeOptions() {
  const options = useState<PracticeOptions>('practice-options', defaultPracticeOptions)
  const initialized = useState<boolean>('practice-options-initialized', () => false)

  function initialize() {
    if (typeof window === 'undefined' || initialized.value) {
      return
    }
    initialized.value = true
    try {
      const raw = localStorage.getItem(storageKey)
      const stored = raw ? (JSON.parse(raw) as Record<string, unknown>) : null
      if (stored && typeof stored === 'object') {
        const scale = Number(stored.imgScale)
        const theme: PracticeTheme = isValidTheme(stored.theme) ? stored.theme : 'system'
        options.value = {
          showAnswer: stored.showAnswer === true,
          markAnswer: stored.markAnswer === true,
          autoExpandOnWrong: stored.autoExpandOnWrong === true,
          imgScale: Number.isFinite(scale)
            ? Math.round(Math.min(2, Math.max(0.5, scale)) * 10) / 10
            : 1,
          theme
        }
      }
    } catch {
      // Stored preferences are optional.
    }

    applyTheme(options.value.theme)

    if (typeof window !== 'undefined' && window.matchMedia && !mediaListenerAttached) {
      mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
      mediaQuery.addEventListener?.('change', () => {
        if (options.value.theme === 'system') {
          applyTheme('system')
        }
      })
      mediaListenerAttached = true
    }
  }

  function save() {
    initialized.value = true
    try {
      localStorage.setItem(storageKey, JSON.stringify(options.value))
    } catch {
      // Preferences still work for this session when storage is unavailable.
    }
    applyTheme(options.value.theme)
  }

  function setImgScale(next: number | string) {
    if (!initialized.value) {
      initialize()
    }
    const value = Number(next)
    if (!Number.isFinite(value)) {
      return
    }
    options.value = {
      ...options.value,
      imgScale: Math.round(Math.min(2, Math.max(0.5, value)) * 10) / 10
    }
    save()
  }

  function setTheme(theme: PracticeTheme) {
    if (!initialized.value) {
      initialize()
    }
    if (!isValidTheme(theme)) {
      return
    }
    options.value = {
      ...options.value,
      theme
    }
    save()
  }

  function cycleTheme() {
    if (!initialized.value) {
      initialize()
    }
    const index = VALID_THEMES.indexOf(options.value.theme)
    const next = VALID_THEMES[(index + 1) % VALID_THEMES.length] ?? 'system'
    setTheme(next)
  }

  function reset() {
    initialized.value = true
    options.value = defaultPracticeOptions()
    save()
  }

  return { options, initialize, save, setImgScale, setTheme, cycleTheme, reset }
}
