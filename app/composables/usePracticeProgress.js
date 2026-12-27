const PROGRESS_KEY = 'mathe-progress-v1'
const BOOKMARKS_KEY = 'mathe-bookmarks-v1'
const EXPANDED_KEY = 'mathe-expanded-chapters'
const MAX_HISTORY = 200

function readJson (storage, key, fallback) {
  try {
    const raw = storage?.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function writeJson (storage, key, value) {
  try {
    storage?.setItem(key, JSON.stringify(value))
  } catch {
    // Storage may be full or disabled.
  }
}

export function usePracticeProgress () {
  const ready = useState('practice-progress-ready', () => false)
  const lastVisit = useState('practice-last-visit', () => null)
  const sectionHistory = useState('practice-section-history', () => ({}))
  const bookmarks = useState('practice-bookmarks', () => [])
  const expandedChapters = useState('practice-expanded-chapters', () => ({}))

  function initialize () {
    if (typeof window === 'undefined' || ready.value) { return }
    const progress = readJson(localStorage, PROGRESS_KEY, null)
    if (progress && typeof progress === 'object') {
      lastVisit.value = progress.lastVisit ?? null
      sectionHistory.value = progress.sectionHistory && typeof progress.sectionHistory === 'object'
        ? progress.sectionHistory
        : {}
    }

    const savedBookmarks = readJson(localStorage, BOOKMARKS_KEY, [])
    bookmarks.value = Array.isArray(savedBookmarks) ? savedBookmarks : []

    const savedExpanded = readJson(sessionStorage, EXPANDED_KEY, {})
    expandedChapters.value = savedExpanded && typeof savedExpanded === 'object' ? savedExpanded : {}

    ready.value = true
  }

  function persistProgress () {
    if (typeof window === 'undefined') { return }
    writeJson(localStorage, PROGRESS_KEY, {
      lastVisit: lastVisit.value,
      sectionHistory: sectionHistory.value
    })
  }

  function persistBookmarks () {
    if (typeof window === 'undefined') { return }
    writeJson(localStorage, BOOKMARKS_KEY, bookmarks.value)
  }

  function persistExpanded () {
    if (typeof window === 'undefined') { return }
    writeJson(sessionStorage, EXPANDED_KEY, expandedChapters.value)
  }

  function recordVisit ({ subject, sectionId, sectionTitle, chapterTitle, page, totalPages }) {
    if (!subject || !sectionId || !page) { return }
    if (!ready.value) { initialize() }
    const now = Date.now()
    lastVisit.value = {
      subject,
      sectionId,
      sectionTitle: sectionTitle || '',
      chapterTitle: chapterTitle || '',
      page,
      totalPages: totalPages || 1,
      updatedAt: now
    }

    const key = `${subject}/${sectionId}`
    const nextHistory = {
      ...sectionHistory.value,
      [key]: { page, totalPages: totalPages || 1, updatedAt: now }
    }
    const entries = Object.entries(nextHistory)
    if (entries.length > MAX_HISTORY) {
      entries.sort((a, b) => (b[1]?.updatedAt ?? 0) - (a[1]?.updatedAt ?? 0))
      sectionHistory.value = Object.fromEntries(entries.slice(0, MAX_HISTORY))
    } else {
      sectionHistory.value = nextHistory
    }
    persistProgress()
  }

  function getSectionProgress (subject, sectionId) {
    if (!ready.value) { return null }
    return sectionHistory.value[`${subject}/${sectionId}`] ?? null
  }

  function isBookmarked (id) {
    if (!ready.value || !id) { return false }
    return bookmarks.value.some(item => item.id === id)
  }

  function toggleBookmark (entry) {
    if (!entry?.id) { return false }
    if (!ready.value) { initialize() }
    const exists = bookmarks.value.some(item => item.id === entry.id)
    if (exists) {
      bookmarks.value = bookmarks.value.filter(item => item.id !== entry.id)
      persistBookmarks()
      return false
    }
    bookmarks.value = [
      { ...entry, addedAt: Date.now() },
      ...bookmarks.value
    ]
    persistBookmarks()
    return true
  }

  function removeBookmark (id) {
    if (!ready.value) { initialize() }
    bookmarks.value = bookmarks.value.filter(item => item.id !== id)
    persistBookmarks()
  }

  function clearBookmarks () {
    if (!ready.value) { initialize() }
    bookmarks.value = []
    persistBookmarks()
  }

  function clearProgress () {
    if (!ready.value) { initialize() }
    lastVisit.value = null
    sectionHistory.value = {}
    persistProgress()
  }

  function getExpandedChapter (subject) {
    if (!ready.value) { return null }
    return expandedChapters.value[subject] ?? null
  }

  function setExpandedChapter (subject, chapterId) {
    if (!subject) { return }
    if (!ready.value) { initialize() }
    const next = { ...expandedChapters.value }
    if (chapterId === null || chapterId === undefined) {
      delete next[subject]
    } else {
      next[subject] = chapterId
    }
    expandedChapters.value = next
    persistExpanded()
  }

  return {
    ready,
    lastVisit,
    sectionHistory,
    bookmarks,
    expandedChapters,
    initialize,
    recordVisit,
    getSectionProgress,
    isBookmarked,
    toggleBookmark,
    removeBookmark,
    clearBookmarks,
    clearProgress,
    getExpandedChapter,
    setExpandedChapter
  }
}
