<template>
  <div>
    <Bar :title="title" back-to="/" />
    <main class="app-container shadow">
      <header class="lesson-header">
        <div class="header-top">
          <h1 class="hint">{{ lesson?.name }}</h1>
          <nav class="subject-tabs" aria-label="切换学科">
            <NuxtLink
              v-for="course in courses"
              :key="course.name"
              :to="'/lesson/' + course.name"
              class="subject-tab"
              :class="{ active: course.name === lesson?.name }"
            >
              {{ course.name }}
            </NuxtLink>
          </nav>
        </div>

        <div class="filter-row">
          <div class="search-box">
            <AppIcon name="search" class="search-icon" />
            <input
              v-model="query"
              type="search"
              class="search-input"
              placeholder="搜索章节或知识点..."
              aria-label="搜索章节或知识点"
            />
            <button
              v-if="query"
              type="button"
              class="clear-btn"
              aria-label="清空搜索"
              @click="query = ''"
            >
              <AppIcon name="close" />
            </button>
          </div>
          <label class="hide-empty-label">
            <input v-model="hideEmpty" type="checkbox" />
            <span>仅看有题</span>
          </label>
        </div>

        <p v-if="isFiltering" class="filter-summary">
          匹配 {{ filteredChapters.length }} 章 / {{ matchedSectionCount }} 小节
        </p>
      </header>

      <hr class="divider" />

      <SelectList
        v-if="filteredChapters.length && lesson"
        :chapters="filteredChapters"
        :subject="lesson.name"
        :expand-all="Boolean(query.trim())"
      />
      <div v-else class="empty-state">
        <p>没有找到匹配的章节或小节</p>
        <button type="button" class="reset-filter-btn" @click="clearFilters">清空筛选</button>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import type { CatalogData, ChapterNode } from '#shared/types'
import { parseQuestionCount } from '~/utils/catalog'

definePageMeta({ key: (route) => route.path })

const route = useRoute()
const { data: catalog } = useNuxtData<CatalogData>('question-catalog')
const courses = computed(() => catalog.value?.trees ?? [])
const lesson = computed(() =>
  courses.value.find(
    (course) => course.name === String(route.params.lessonName ?? '').replace(/\.html$/, '')
  )
)
if (!lesson.value) {
  throw createError({ statusCode: 404, statusMessage: 'Subject not found' })
}

const title = computed(() => `${lesson.value?.name ?? ''} - 扶朕起来朕还能学`)
useHead({ title })

const query = ref('')
const hideEmpty = ref(false)
const isFiltering = computed(() => Boolean(query.value.trim()) || hideEmpty.value)

const filteredChapters = computed(() => {
  const keyword = query.value.trim().toLowerCase()
  const result: Array<ChapterNode & { children: NonNullable<ChapterNode['children']> }> = []

  for (const chapter of lesson.value?.data ?? []) {
    const chapterMatches = keyword && chapter.text.toLowerCase().includes(keyword)
    const children = (chapter.children ?? []).filter((section) => {
      const count =
        parseQuestionCount(section.text) ??
        (typeof section.count === 'number' ? section.count : null)
      if (hideEmpty.value && count === 0) {
        return false
      }
      if (!keyword || chapterMatches) {
        return true
      }
      return section.text.toLowerCase().includes(keyword)
    })

    if (children.length) {
      result.push({ ...chapter, children })
    }
  }
  return result
})

const matchedSectionCount = computed(() =>
  filteredChapters.value.reduce((sum, chapter) => sum + chapter.children.length, 0)
)

function clearFilters() {
  query.value = ''
  hideEmpty.value = false
}
</script>

<style scoped>
.lesson-header {
  padding: 0.9rem 1rem 0.65rem;
  text-align: left;
}

.header-top {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem 1rem;
  margin-bottom: 0.65rem;
}

.hint {
  color: var(--purple-dark);
  font-size: 1.4rem;
  font-weight: 500;
  margin: 0;
}

.subject-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 0.9rem;
}

.subject-tab {
  padding: 0.2rem 0;
  color: var(--text-muted);
  font-size: 0.92rem;
  border-bottom: 2px solid transparent;
  text-decoration: none;
}

.subject-tab:hover {
  color: var(--purple-dark);
  text-decoration: none;
}

.subject-tab.active {
  color: var(--purple-dark);
  border-bottom-color: var(--purple);
  font-weight: 600;
}

.filter-row {
  display: flex;
  align-items: center;
  gap: 0.85rem;
}

.search-box {
  position: relative;
  flex: 1;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 0.55rem;
  font-size: 18px;
  color: var(--text-muted);
  pointer-events: none;
}

.search-input {
  width: 100%;
  height: 36px;
  padding: 0 2rem 0 2rem;
  border: 0;
  border-bottom: 1px solid var(--border);
  background: transparent;
  color: var(--text);
  font-size: 0.94rem;
  outline: none;
}

.search-input:focus {
  border-bottom-color: var(--purple);
}

.search-input::placeholder {
  color: var(--text-muted);
}

.clear-btn {
  position: absolute;
  right: 0;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border: 0;
  background: transparent;
  color: var(--text-muted);
}

.clear-btn .app-icon {
  font-size: 17px;
}

.hide-empty-label {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  flex-shrink: 0;
  font-size: 0.86rem;
  color: var(--text-muted);
  cursor: pointer;
  user-select: none;
}

.filter-summary {
  margin: 0.45rem 0 0;
  font-size: 0.8rem;
  color: var(--text-muted);
}

.divider {
  margin: 0;
}

.empty-state {
  padding: 2rem 1rem;
  color: var(--text-muted);
}

.reset-filter-btn {
  padding: 0.35rem 0.9rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--purple-dark);
}

.reset-filter-btn:hover {
  background: var(--purple-soft);
}
</style>
