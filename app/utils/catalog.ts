import type {
  CourseTree,
  DifficultyInfo,
  FlattenedSection,
  SubjectMeta,
  SubjectStats
} from '#shared/types'

const COUNT_PATTERN = /[（(]\s*(\d+)\s*题\s*[）)]\s*$/

export function parseQuestionCount(text: unknown): number | null {
  if (typeof text !== 'string') {
    return null
  }
  const match = text.match(COUNT_PATTERN)
  return match ? Number(match[1]) : null
}

export function stripCountSuffix(text: unknown): string {
  if (typeof text !== 'string') {
    return ''
  }
  return text.replace(COUNT_PATTERN, '').trim()
}

export function getSubjectStats(lesson: CourseTree | undefined | null): SubjectStats {
  const chapters = lesson?.data ?? []
  const chapterCount = chapters.length
  let sectionCount = 0
  let questionCount = 0

  for (const chapter of chapters) {
    const children = chapter.children ?? []
    sectionCount += children.length
    const chapterTotal = parseQuestionCount(chapter.text)
    if (chapterTotal !== null) {
      questionCount += chapterTotal
    } else {
      for (const section of children) {
        questionCount +=
          parseQuestionCount(section.text) ??
          (typeof section.count === 'number' ? section.count : 0)
      }
    }
  }

  return { chapterCount, sectionCount, questionCount }
}

export function getSubjectMeta(name: string): SubjectMeta {
  switch (name) {
    case '高等数学':
      return { icon: 'functions', desc: '极限、导数、积分、级数、微分方程', color: '#8e24aa' }
    case '概率统计':
      return { icon: 'analytics', desc: '随机变量、分布、期望方差、假设检验', color: '#1976d2' }
    case '线性代数':
      return { icon: 'grid_on', desc: '行列式、矩阵、向量组、特征值与二次型', color: '#00796b' }
    case '复变函数':
      return { icon: 'waves', desc: '解析函数、积分、留数与拉普拉斯变换', color: '#d81b60' }
    default:
      return { icon: 'book', desc: '题库章节练习', color: '#8e24aa' }
  }
}

export function flattenCourseSections(course: CourseTree | undefined | null): FlattenedSection[] {
  const result: FlattenedSection[] = []
  for (const chapter of course?.data ?? []) {
    for (const section of chapter.children ?? []) {
      const parsed = parseQuestionCount(section.text)
      result.push({
        ...section,
        chapterId: chapter.id,
        chapterText: chapter.text,
        cleanTitle: stripCountSuffix(section.text),
        cleanChapterTitle: stripCountSuffix(chapter.text),
        questionCount: parsed ?? (typeof section.count === 'number' ? section.count : null)
      })
    }
  }
  return result
}

export function formatDifficulty(diff?: string | null): DifficultyInfo {
  switch (diff) {
    case 'Easy':
      return { label: '简单', level: 'easy' }
    case 'Averge':
    case 'Average':
      return { label: '中等', level: 'medium' }
    case 'Hard':
      return { label: '困难', level: 'hard' }
    default:
      return { label: diff || '未知', level: 'default' }
  }
}
