import type { BookmarkEntry, SectionProgress, VisitRecord } from '#shared/types'

const PROGRESS_KEY = 'mathe-progress-v1'
const BOOKMARKS_KEY = 'mathe-bookmarks-v1'
const EXPANDED_KEY = 'mathe-expanded-chapters'
const MAX_HISTORY = 200

interface StoredProgress {
  lastVisit?: VisitRecord | null
  sectionHistory?: Record<string, SectionProgress>
}

interface RecordVisitInput {
  subject: string
  sectionId: string
  sectionTitle?: string
  chapterTitle?: string
  page: number
  totalPages?: number
}

function readJson<T>(storage: Storage | undefined, key: string, fallback: T): T {
  try {
    const raw = storage?.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeJson(storage: Storage | undefined, key: string, value: unknown): void {
  try {
    storage?.setItem(key, JSON.stringify(value))
  } catch {
    // Storage may be full or disabled.
  }
}

export function usePracticeProgress() {
  const ready = useState<boolean>('practice-progress-ready', () => false)
  const lastVisit = useState<VisitRecord | null>('practice-last-visit', () => null)
  const sectionHistory = useState<Record<string, SectionProgress>>(
    'practice-section-history',
    () => ({})
  )
  const bookmarks = useState<BookmarkEntry[]>('practice-bookmarks', () => [])
  const expandedChapters = useState<Record<string, string>>(
    'practice-expanded-chapters',
    () => ({})
  )

  function initialize() {
    if (typeof window === 'undefined' || ready.value) {
      return
    }
    const progress = readJson<StoredProgress | null>(localStorage, PROGRESS_KEY, null)
    if (progress && typeof progress === 'object') {
      lastVisit.value = progress.lastVisit ?? null
      sectionHistory.value =
        progress.sectionHistory && typeof progress.sectionHistory === 'object'
          ? progress.sectionHistory
          : {}
    }

    const savedBookmarks = readJson<unknown>(localStorage, BOOKMARKS_KEY, [])
    bookmarks.value = Array.isArray(savedBookmarks) ? (savedBookmarks as BookmarkEntry[]) : []

    const savedExpanded = readJson<unknown>(sessionStorage, EXPANDED_KEY, {})
    expandedChapters.value =
      savedExpanded && typeof savedExpanded === 'object'
        ? (savedExpanded as Record<string, string>)
        : {}

    ready.value = true
  }

  function persistProgress() {
    if (typeof window === 'undefined') {
      return
    }
    writeJson(localStorage, PROGRESS_KEY, {
      lastVisit: lastVisit.value,
      sectionHistory: sectionHistory.value
    })
  }

  function persistBookmarks() {
    if (typeof window === 'undefined') {
      return
    }
    writeJson(localStorage, BOOKMARKS_KEY, bookmarks.value)
  }

  function persistExpanded() {
    if (typeof window === 'undefined') {
      return
    }
    writeJson(sessionStorage, EXPANDED_KEY, expandedChapters.value)
  }

  function recordVisit({
    subject,
    sectionId,
    sectionTitle,
    chapterTitle,
    page,
    totalPages
  }: RecordVisitInput) {
    if (!subject || !sectionId || !page) {
      return
    }
    if (!ready.value) {
      initialize()
    }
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
    const nextHistory: Record<string, SectionProgress> = {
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

  function getSectionProgress(subject: string, sectionId: string): SectionProgress | null {
    if (!ready.value) {
      return null
    }
    return sectionHistory.value[`${subject}/${sectionId}`] ?? null
  }

  function isBookmarked(id?: string): boolean {
    if (!ready.value || !id) {
      return false
    }
    return bookmarks.value.some((item) => item.id === id)
  }

  function toggleBookmark(entry: BookmarkEntry): boolean {
    if (!entry?.id) {
      return false
    }
    if (!ready.value) {
      initialize()
    }
    const exists = bookmarks.value.some((item) => item.id === entry.id)
    if (exists) {
      bookmarks.value = bookmarks.value.filter((item) => item.id !== entry.id)
      persistBookmarks()
      return false
    }
    bookmarks.value = [{ ...entry, addedAt: Date.now() }, ...bookmarks.value]
    persistBookmarks()
    return true
  }

  function removeBookmark(id: string) {
    if (!ready.value) {
      initialize()
    }
    bookmarks.value = bookmarks.value.filter((item) => item.id !== id)
    persistBookmarks()
  }

  function clearBookmarks() {
    if (!ready.value) {
      initialize()
    }
    bookmarks.value = []
    persistBookmarks()
  }

  function clearProgress() {
    if (!ready.value) {
      initialize()
    }
    lastVisit.value = null
    sectionHistory.value = {}
    persistProgress()
  }

  function getExpandedChapter(subject: string): string | null {
    if (!ready.value) {
      return null
    }
    return expandedChapters.value[subject] ?? null
  }

  function setExpandedChapter(subject: string, chapterId: string | null | undefined) {
    if (!subject) {
      return
    }
    if (!ready.value) {
      initialize()
    }
    if (chapterId === null || chapterId === undefined) {
      const { [subject]: _removed, ...rest } = expandedChapters.value
      expandedChapters.value = rest
    } else {
      expandedChapters.value = {
        ...expandedChapters.value,
        [subject]: chapterId
      }
    }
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
