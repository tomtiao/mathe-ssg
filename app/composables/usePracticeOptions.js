const storageKey = 'options'

export const defaultPracticeOptions = () => ({
  showAnswer: false,
  markAnswer: false,
  imgScale: 1
})

export function usePracticeOptions () {
  const options = useState('practice-options', defaultPracticeOptions)

  function initialize () {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey))
      if (!stored) { return }
      const scale = Number(stored.imgScale)
      options.value = {
        showAnswer: stored.showAnswer === true,
        markAnswer: stored.markAnswer === true,
        imgScale: Number.isFinite(scale) ? Math.min(2, Math.max(0.5, scale)) : 1
      }
    } catch {
      // Stored preferences are optional.
    }
  }

  function save () {
    try {
      localStorage.setItem(storageKey, JSON.stringify(options.value))
    } catch {
      // Preferences still work for this session when storage is unavailable.
    }
  }

  function reset () {
    options.value = defaultPracticeOptions()
    save()
  }

  return { options, initialize, save, reset }
}
