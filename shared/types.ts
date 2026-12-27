export interface QuestionImage {
  src: string | null
  width?: number
  height?: number
}

export interface QuestionOption extends QuestionImage {
  correct: boolean
}

export interface QuestionItem {
  id: string
  diff?: string
  stem?: QuestionImage | string | null
  options: QuestionOption[]
  explanation?: QuestionImage | string | null
}

export interface QuestionPageData {
  totalPages: number
  offset: number
  questions: QuestionItem[]
}

export interface SectionNode {
  id: string
  text: string
  count?: number
}

export interface ChapterNode {
  id: string
  text: string
  children?: SectionNode[]
}

export interface CourseTree {
  name: string
  data: ChapterNode[]
}

export interface CatalogData {
  trees: CourseTree[]
  update?: number
}

export interface FlattenedSection extends SectionNode {
  chapterId: string
  chapterText: string
  cleanTitle: string
  cleanChapterTitle: string
  questionCount: number | null
}

export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'default'

export interface DifficultyInfo {
  label: string
  level: DifficultyLevel
}

export interface SubjectMeta {
  icon: string
  desc: string
  color: string
}

export interface SubjectStats {
  chapterCount: number
  sectionCount: number
  questionCount: number
}

export type PracticeTheme = 'system' | 'light' | 'dark'

export interface PracticeOptions {
  showAnswer: boolean
  markAnswer: boolean
  autoExpandOnWrong: boolean
  imgScale: number
  theme: PracticeTheme
}

export interface VisitRecord {
  subject: string
  sectionId: string
  sectionTitle: string
  chapterTitle: string
  page: number
  totalPages: number
  updatedAt: number
}

export interface SectionProgress {
  page: number
  totalPages: number
  updatedAt: number
}

export interface BookmarkEntry {
  id: string
  subject: string
  sectionId: string
  sectionTitle: string
  page: number
  no?: number
  diff?: string
  addedAt?: number
}

export interface QuestionStatusPayload {
  id: string
  attempted: boolean
  correct: boolean
}

export interface BulkExplanationCommand {
  open: boolean
  seq: number
}
