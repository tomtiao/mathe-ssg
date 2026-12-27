import { describe, expect, it } from 'vitest'
import { usePracticeOptions } from '~/composables/usePracticeOptions'
import { usePracticeProgress } from '~/composables/usePracticeProgress'

describe('usePracticeOptions', () => {
  it('initializes defaults and clamps stored values', () => {
    const { options, initialize } = usePracticeOptions()
    expect(options.value).toEqual({
      showAnswer: false,
      markAnswer: false,
      autoExpandOnWrong: false,
      imgScale: 1,
      theme: 'system'
    })

    localStorage.setItem(
      'options',
      JSON.stringify({
        showAnswer: true,
        markAnswer: 'yes',
        autoExpandOnWrong: true,
        imgScale: 3.7,
        theme: 'invalid'
      })
    )

    initialize()
    expect(options.value).toEqual({
      showAnswer: true,
      markAnswer: false,
      autoExpandOnWrong: true,
      imgScale: 2,
      theme: 'system'
    })
  })

  it('supports updating scale, cycling theme, and resetting', () => {
    const { options, initialize, setImgScale, setTheme, cycleTheme, reset } = usePracticeOptions()
    initialize()

    setImgScale(0.2)
    expect(options.value.imgScale).toBe(0.5)

    setTheme('light')
    expect(options.value.theme).toBe('light')
    expect(document.documentElement.dataset.theme).toBe('light')

    cycleTheme()
    expect(options.value.theme).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')

    cycleTheme()
    expect(options.value.theme).toBe('system')

    reset()
    expect(options.value).toEqual({
      showAnswer: false,
      markAnswer: false,
      autoExpandOnWrong: false,
      imgScale: 1,
      theme: 'system'
    })
  })

  it('preserves stored options when mutators run before initialize()', () => {
    localStorage.setItem(
      'options',
      JSON.stringify({
        showAnswer: true,
        markAnswer: true,
        autoExpandOnWrong: false,
        imgScale: 1.4,
        theme: 'light'
      })
    )

    const { options, setTheme, setImgScale } = usePracticeOptions()
    setTheme('dark')
    expect(options.value.showAnswer).toBe(true)
    expect(options.value.markAnswer).toBe(true)
    expect(options.value.imgScale).toBe(1.4)
    expect(options.value.theme).toBe('dark')

    setImgScale(1.6)
    expect(options.value.imgScale).toBe(1.6)
    expect(JSON.parse(localStorage.getItem('options') || '{}').showAnswer).toBe(true)
  })
})

describe('usePracticeProgress', () => {
  it('records visits and caps sectionHistory at 200 items', () => {
    const { initialize, lastVisit, sectionHistory, recordVisit } = usePracticeProgress()
    initialize()

    for (let i = 1; i <= 205; i++) {
      recordVisit({
        subject: '高等数学',
        sectionId: `s-${i}`,
        sectionTitle: `小节 ${i}`,
        chapterTitle: '第1章',
        page: 1,
        totalPages: 2
      })
    }

    expect(Object.keys(sectionHistory.value)).toHaveLength(200)
    expect(lastVisit.value?.sectionId).toBe('s-205')
  })

  it('preserves stored history and expanded chapters when mutating before initialize()', () => {
    localStorage.setItem(
      'mathe-progress-v1',
      JSON.stringify({
        lastVisit: { subject: '高等数学', sectionId: 'prev', page: 3 },
        sectionHistory: {
          '高等数学/prev': { page: 3, totalPages: 5, updatedAt: 1000 }
        }
      })
    )
    sessionStorage.setItem('mathe-expanded-chapters', JSON.stringify({ 线性代数: 'xd-ch1' }))

    const { sectionHistory, expandedChapters, recordVisit, setExpandedChapter } =
      usePracticeProgress()

    recordVisit({
      subject: '高等数学',
      sectionId: 'curr',
      sectionTitle: '当前小节',
      chapterTitle: '第1章',
      page: 1,
      totalPages: 4
    })
    setExpandedChapter('高等数学', 'gs-ch1')

    expect(sectionHistory.value['高等数学/prev']).toBeTruthy()
    expect(sectionHistory.value['高等数学/curr']).toBeTruthy()
    expect(expandedChapters.value).toEqual({
      线性代数: 'xd-ch1',
      高等数学: 'gs-ch1'
    })
  })

  it('manages bookmarks and clearing progress', () => {
    const {
      initialize,
      bookmarks,
      isBookmarked,
      toggleBookmark,
      removeBookmark,
      clearBookmarks,
      recordVisit,
      clearProgress,
      lastVisit
    } = usePracticeProgress()
    initialize()

    const entry = {
      id: 'q-1',
      subject: '高等数学',
      sectionId: 's-1',
      sectionTitle: '1.1 函数',
      page: 1,
      no: 1,
      diff: 'Easy'
    }

    expect(toggleBookmark(entry)).toBe(true)
    expect(isBookmarked('q-1')).toBe(true)
    expect(bookmarks.value).toHaveLength(1)

    expect(toggleBookmark(entry)).toBe(false)
    expect(isBookmarked('q-1')).toBe(false)

    toggleBookmark(entry)
    toggleBookmark({ ...entry, id: 'q-2' })
    removeBookmark('q-1')
    expect(bookmarks.value.map((item) => item.id)).toEqual(['q-2'])

    clearBookmarks()
    expect(bookmarks.value).toEqual([])

    recordVisit({ subject: '高等数学', sectionId: 's-1', page: 2, totalPages: 3 })
    clearProgress()
    expect(lastVisit.value).toBeNull()
  })
})
