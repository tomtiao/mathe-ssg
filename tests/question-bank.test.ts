import { describe, expect, it } from 'vitest'
import { questionPagePath, subjectCodes } from '#shared/question-bank'

describe('question-bank helpers', () => {
  it('maps all four subjects to their short codes', () => {
    expect(subjectCodes.get('高等数学')).toBe('gs')
    expect(subjectCodes.get('概率统计')).toBe('gl')
    expect(subjectCodes.get('复变函数')).toBe('fb')
    expect(subjectCodes.get('线性代数')).toBe('xd')
    expect(subjectCodes.size).toBe(4)
  })

  it('builds question page paths with default and explicit pages', () => {
    expect(questionPagePath('高等数学', 'sec-1')).toBe('/page/高等数学/sec-1/1')
    expect(questionPagePath('复变函数', '6', 3)).toBe('/page/复变函数/6/3')
  })
})
