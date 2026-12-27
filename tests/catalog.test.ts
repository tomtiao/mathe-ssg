import { describe, expect, it } from 'vitest'
import {
  flattenCourseSections,
  formatDifficulty,
  getSubjectMeta,
  getSubjectStats,
  parseQuestionCount,
  stripCountSuffix
} from '~/utils/catalog'

describe('catalog utilities', () => {
  it('parses question counts from half-width and full-width parentheses', () => {
    expect(parseQuestionCount('1.1 函数(54题)')).toBe(54)
    expect(parseQuestionCount('1.2 空小节（0题）')).toBe(0)
    expect(parseQuestionCount('1.3 带空格 ( 12 题 )')).toBe(12)
    expect(parseQuestionCount('没有数字的小节')).toBeNull()
    expect(parseQuestionCount(null)).toBeNull()
  })

  it('strips trailing count suffixes cleanly', () => {
    expect(stripCountSuffix('第1章 极限与连续(571题)')).toBe('第1章 极限与连续')
    expect(stripCountSuffix('1.2 空小节（0题）')).toBe('1.2 空小节')
    expect(stripCountSuffix('普通标题')).toBe('普通标题')
    expect(stripCountSuffix(undefined)).toBe('')
  })

  it('computes subject stats using chapter totals and section fallbacks', () => {
    const lesson = {
      name: '高等数学',
      data: [
        {
          id: 'c1',
          text: '第1章(10题)',
          children: [
            { id: 's1', text: '1.1(4题)' },
            { id: 's2', text: '1.2(6题)' }
          ]
        },
        {
          id: 'c2',
          text: '第2章',
          children: [
            { id: 's3', text: '2.1(3题)' },
            { id: 's4', text: '2.2', count: 5 }
          ]
        }
      ]
    }
    expect(getSubjectStats(lesson)).toEqual({
      chapterCount: 2,
      sectionCount: 4,
      questionCount: 18
    })
  })

  it('returns metadata for known and fallback subjects', () => {
    expect(getSubjectMeta('高等数学').icon).toBe('functions')
    expect(getSubjectMeta('概率统计').icon).toBe('analytics')
    expect(getSubjectMeta('线性代数').icon).toBe('grid_on')
    expect(getSubjectMeta('复变函数').icon).toBe('waves')
    expect(getSubjectMeta('其他').icon).toBe('book')
  })

  it('flattens course sections with clean titles and counts', () => {
    const sections = flattenCourseSections({
      name: '高等数学',
      data: [
        {
          id: 'ch1',
          text: '第一章(5题)',
          children: [
            { id: 's1', text: '1.1 极限(5题)' },
            { id: 's2', text: '1.2 无题(0题)' }
          ]
        }
      ]
    })

    expect(sections).toHaveLength(2)
    expect(sections[0]).toMatchObject({
      id: 's1',
      chapterId: 'ch1',
      cleanTitle: '1.1 极限',
      cleanChapterTitle: '第一章',
      questionCount: 5
    })
    expect(sections[1]?.questionCount).toBe(0)
  })

  it('localizes difficulty values including the Averge typo', () => {
    expect(formatDifficulty('Easy')).toEqual({ label: '简单', level: 'easy' })
    expect(formatDifficulty('Averge')).toEqual({ label: '中等', level: 'medium' })
    expect(formatDifficulty('Average')).toEqual({ label: '中等', level: 'medium' })
    expect(formatDifficulty('Hard')).toEqual({ label: '困难', level: 'hard' })
    expect(formatDifficulty('Custom')).toEqual({ label: 'Custom', level: 'default' })
    expect(formatDifficulty('')).toEqual({ label: '未知', level: 'default' })
  })
})
