<template>
  <div>
    <Bar :title="cleanSectionTitle" :back-to="'/lesson/' + subject">
      <LinkItem to="/" icon="home" title="主页" />
      <AccordionSection
        title="切换学科"
        :expanded="showCourses"
        @toggle="showCourses = !showCourses"
      >
        <LinkItem
          v-for="lesson in catalog?.trees ?? []"
          :key="lesson.name"
          :to="'/lesson/' + lesson.name"
          icon="book"
          :title="lesson.name"
          :active="lesson.name === subject"
        />
      </AccordionSection>
      <hr />
      <div class="drawer-section-label">{{ cleanChapterTitle }}</div>
      <LinkItem
        v-for="item in sections"
        :key="item.id"
        :to="questionPagePath(subject, item.id, 1)"
        :title="stripCountSuffix(item.text)"
        :badge="sectionBadge(item.text)"
        :active="item.id === sectionId"
        :muted="parseQuestionCount(item.text) === 0"
      />
      <hr />
    </Bar>

    <main class="app-container practice-main">
      <div class="toolbar-strip">
        <nav class="breadcrumb" aria-label="当前位置">
          <NuxtLink :to="'/lesson/' + subject">{{ subject }}</NuxtLink>
          <span class="crumb-sep">/</span>
          <span class="crumb-chapter">{{ cleanChapterTitle }}</span>
          <span class="crumb-sep">/</span>
          <span class="crumb-current">{{ cleanSectionTitle }}</span>
        </nav>

        <div class="strip-controls">
          <span class="stats-text">
            已答 {{ answeredCount }}/{{ bankPage?.questions.length ?? 0
            }}<template v-if="answeredCount > 0">（对 {{ correctCount }}）</template>
          </span>
          <span class="zoom-inline" role="group" aria-label="公式缩放">
            <button
              type="button"
              class="strip-btn"
              aria-label="缩小公式"
              :disabled="options.imgScale <= 0.5"
              @click="setImgScale(options.imgScale - 0.1)"
            >
              −
            </button>
            <span class="zoom-value">{{ options.imgScale.toFixed(1) }}x</span>
            <button
              type="button"
              class="strip-btn"
              aria-label="放大公式"
              :disabled="options.imgScale >= 2"
              @click="setImgScale(options.imgScale + 0.1)"
            >
              +
            </button>
          </span>
          <button type="button" class="strip-btn" @click="toggleAllExplanations">
            {{ allExpanded ? '收起全部解析' : '展开全部解析' }}
          </button>
          <button
            v-if="answeredCount > 0"
            type="button"
            class="strip-btn"
            @click="resetAllQuestions"
          >
            重置
          </button>
        </div>
      </div>

      <Question
        v-for="(question, qIndex) in bankPage?.questions ?? []"
        :key="question.id"
        :question="question"
        :no="(bankPage?.offset ?? 0) + qIndex + 1"
        :subject="subject"
        :section-id="sectionId"
        :section-title="currentSection.text"
        :page="current"
        :eager-stem="qIndex < 2"
        :eager-options="qIndex === 0"
        :high-priority-stem="qIndex === 0"
        :bulk-explanation="bulkExplanation"
        :reset-signal="resetSignal"
        @status-change="onStatusChange"
      />
      <p v-if="!bankPage?.questions.length" class="empty">本小节暂无题目</p>

      <QuestionPagination
        :current="current"
        :total-pages="bankPage?.totalPages ?? 1"
        :link-to-page="linkToPage"
      />

      <nav v-if="previous || next" class="sections" aria-label="相邻小节">
        <NuxtLink v-if="previous" :to="questionPagePath(subject, previous.id, 1)">
          <AppIcon name="keyboard_arrow_left" />
          <span
            >{{ previous.chapterId !== currentSection.chapterId ? '上一章：' : ''
            }}{{ previous.cleanTitle }}</span
          >
        </NuxtLink>
        <NuxtLink v-if="next" :to="questionPagePath(subject, next.id, 1)">
          <span
            >{{ next.chapterId !== currentSection.chapterId ? '下一章：' : ''
            }}{{ next.cleanTitle }}</span
          >
          <AppIcon name="keyboard_arrow_right" />
        </NuxtLink>
      </nav>
    </main>

    <button
      v-if="showTopBtn"
      type="button"
      class="back-to-top"
      aria-label="回到顶部"
      title="回到顶部"
      @click="scrollToTop"
    >
      <AppIcon name="keyboard_arrow_up" />
    </button>
  </div>
</template>

<script setup lang="ts">
import type {
  BulkExplanationCommand,
  CatalogData,
  FlattenedSection,
  QuestionPageData,
  QuestionStatusPayload
} from '#shared/types'
import { questionPagePath, subjectCodes } from '#shared/question-bank'
import { flattenCourseSections, parseQuestionCount, stripCountSuffix } from '~/utils/catalog'

definePageMeta({ key: (route) => route.path })

const route = useRoute()
const showCourses = ref(false)
const { data: catalog } = useNuxtData<CatalogData>('question-catalog')
const { options, initialize: initOptions, setImgScale } = usePracticeOptions()
const { recordVisit, setExpandedChapter } = usePracticeProgress()

const subject = String(route.params.tk ?? '')
const sectionId = String(route.params.tid ?? '')
const current = Number(String(route.params.page ?? '').replace(/\.html$/, ''))
const course = catalog.value?.trees.find((lesson) => lesson.name === subject)
const allSections = flattenCourseSections(course)
const currentIdx = allSections.findIndex((item) => item.id === sectionId)
const matchedSection = allSections[currentIdx]
if (currentIdx === -1 || !matchedSection || !Number.isSafeInteger(current) || current < 1) {
  throw createError({ statusCode: 404, statusMessage: 'Question page not found' })
}

const currentSection: FlattenedSection = matchedSection
const chapter = course?.data.find((item) => item.id === currentSection.chapterId)
const sections = chapter?.children ?? []
const cleanSectionTitle = currentSection.cleanTitle
const cleanChapterTitle = currentSection.cleanChapterTitle

function findNeighbor(step: -1 | 1): FlattenedSection | null {
  for (let i = currentIdx + step; i >= 0 && i < allSections.length; i += step) {
    const candidate = allSections[i]
    if (candidate && candidate.questionCount !== 0) {
      return candidate
    }
  }
  return null
}

const previous = findNeighbor(-1)
const next = findNeighbor(1)

const title = `${cleanSectionTitle} - ${subject} - 扶朕起来朕还能学`
useHead({ title })

const key = `${subjectCodes.get(subject)}/${sectionId}/${current}`
const { data: bankPage, error } = await useAsyncData<QuestionPageData>(`question-page:${key}`, () =>
  $fetch<QuestionPageData>(`/question-data/${key}.json`)
)
if (error.value || !bankPage.value) {
  throw createError({
    statusCode: error.value?.statusCode || 404,
    statusMessage: 'Question data unavailable'
  })
}

const linkToPage = (targetPage: number) => questionPagePath(subject, sectionId, targetPage)

function sectionBadge(text: string) {
  const count = parseQuestionCount(text)
  if (count === 0) {
    return '暂无'
  }
  return count !== null ? `${count} 题` : ''
}

const statusMap = ref<Record<string, QuestionStatusPayload>>({})
const allExpanded = ref(false)
const bulkExplanation = ref<BulkExplanationCommand | null>(null)
const resetSignal = ref(0)
const showTopBtn = ref(false)

const answeredCount = computed(
  () => Object.values(statusMap.value).filter((item) => item.attempted).length
)
const correctCount = computed(
  () => Object.values(statusMap.value).filter((item) => item.correct).length
)

function onStatusChange(payload: QuestionStatusPayload) {
  statusMap.value = {
    ...statusMap.value,
    [payload.id]: payload
  }
}

function toggleAllExplanations() {
  const open = !allExpanded.value
  allExpanded.value = open
  bulkExplanation.value = { open, seq: (bulkExplanation.value?.seq ?? 0) + 1 }
}

function resetAllQuestions() {
  resetSignal.value++
  statusMap.value = {}
  allExpanded.value = false
}

function handleKeydown(event: KeyboardEvent) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
    return
  }
  const target = event.target as HTMLElement | null
  const tag = target?.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
    return
  }
  if (document.querySelector('dialog[open]')) {
    return
  }

  if (event.key === 'ArrowLeft' && current > 1) {
    event.preventDefault()
    navigateTo(linkToPage(current - 1))
  } else if (event.key === 'ArrowRight' && bankPage.value && current < bankPage.value.totalPages) {
    event.preventDefault()
    navigateTo(linkToPage(current + 1))
  }
}

function handleScroll() {
  showTopBtn.value = window.scrollY > 400
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  initOptions()
  allExpanded.value = options.value.showAnswer
  recordVisit({
    subject,
    sectionId,
    sectionTitle: currentSection.text,
    chapterTitle: currentSection.chapterText,
    page: current,
    totalPages: bankPage.value?.totalPages ?? 1
  })
  setExpandedChapter(subject, currentSection.chapterId)
  window.addEventListener('keydown', handleKeydown)
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.drawer-section-label {
  padding: 0.4rem 1rem 0.2rem;
  font-size: 0.78rem;
  color: var(--text-muted);
}

.practice-main {
  text-align: left;
  padding-bottom: 1.5rem;
}

.toolbar-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.35rem 1rem;
  padding: 0.5rem 0.65rem;
  background: var(--surface);
  font-size: 0.82rem;
  color: var(--text-muted);
  border-bottom: 1px solid var(--border);
  margin-bottom: 0.6rem;
}

.breadcrumb {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem;
  min-width: 0;
}

.breadcrumb a {
  color: var(--purple-dark);
}

.crumb-sep {
  opacity: 0.5;
}

.crumb-current {
  color: var(--text);
}

.strip-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.15rem 0.7rem;
}

.stats-text {
  color: var(--text-muted);
}

.zoom-inline {
  display: inline-flex;
  align-items: center;
  gap: 0.15rem;
}

.zoom-value {
  min-width: 32px;
  text-align: center;
  color: var(--text);
}

.strip-btn {
  padding: 0.2rem 0.35rem;
  border: 0;
  border-radius: 2px;
  background: transparent;
  color: var(--purple-dark);
  font-size: 0.82rem;
}

.strip-btn:hover:not(:disabled) {
  background: var(--purple-soft);
}

.strip-btn:disabled {
  opacity: 0.35;
  cursor: default;
}

.empty {
  padding: 2rem 1rem;
  text-align: center;
  background: var(--surface);
}

.sections {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 0.5rem 1.25rem;
  margin-top: 0.9rem;
  padding: 0 0.5rem;
}

.sections a {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 0.25rem 0.6rem;
  color: var(--text);
  font-size: 14px;
  line-height: 1.3;
  border-radius: 2px;
}

.sections a:hover {
  background: var(--surface-hover);
  color: var(--purple-dark);
  text-decoration: none;
}

.sections .app-icon {
  flex: none;
}

.back-to-top {
  position: fixed;
  right: 16px;
  bottom: 20px;
  z-index: 25;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border: 1px solid var(--border);
  border-radius: 50%;
  background: var(--surface-solid);
  color: var(--purple-dark);
  box-shadow: var(--shadow-sm);
}

.back-to-top:hover {
  background: var(--purple-soft);
}

@media (max-width: 600px) {
  .toolbar-strip {
    padding: 0.45rem 0.5rem;
  }

  .back-to-top {
    right: 12px;
    bottom: 14px;
    width: 38px;
    height: 38px;
  }
}
</style>
