<template>
  <div>
    <Bar title="我的收藏 - 扶朕起来朕还能学" back-to="/" />
    <main class="app-container favorites-main">
      <div class="favorites-header shadow">
        <div class="header-top">
          <h1>我的收藏</h1>
          <button
            v-if="ready && bookmarks.length"
            type="button"
            class="clear-btn"
            :class="{ confirming: confirmClear }"
            @click="handleClearAll"
          >
            {{ confirmClear ? '再次点击确认清空' : '清空收藏' }}
          </button>
        </div>

        <p class="subtitle">
          <template v-if="ready && bookmarks.length">
            共 {{ bookmarks.length }} 道题目，保存在当前浏览器本地。
          </template>
          <template v-else> 点击题目右上角的星标即可收藏到这里。 </template>
        </p>

        <div v-if="ready && availableSubjects.length > 1" class="filter-tabs">
          <button
            type="button"
            class="filter-tab"
            :class="{ active: selectedSubject === '全部' }"
            @click="selectedSubject = '全部'"
          >
            全部 ({{ bookmarks.length }})
          </button>
          <button
            v-for="item in availableSubjects"
            :key="item.name"
            type="button"
            class="filter-tab"
            :class="{ active: selectedSubject === item.name }"
            @click="selectedSubject = item.name"
          >
            {{ item.name }} ({{ item.count }})
          </button>
        </div>
      </div>

      <div v-if="!ready" class="state-box shadow">正在读取本地收藏...</div>

      <div v-else-if="!bookmarks.length" class="state-box shadow">
        <p>还没有收藏任何题目。</p>
        <p class="empty-links">
          <NuxtLink v-for="lesson in lessons" :key="lesson.name" :to="'/lesson/' + lesson.name">
            {{ lesson.name }}
          </NuxtLink>
        </p>
      </div>

      <div v-else-if="loading" class="state-box shadow">正在加载收藏题目...</div>

      <div v-else class="list-wrap">
        <div v-for="entry in resolvedBookmarks" :key="entry.meta.id" class="bookmark-item">
          <div class="source-bar">
            <span
              >{{ entry.meta.subject }} · {{ stripCountSuffix(entry.meta.sectionTitle) }} · 第
              {{ entry.meta.page }} 页</span
            >
            <NuxtLink
              :to="questionPagePath(entry.meta.subject, entry.meta.sectionId, entry.meta.page)"
            >
              回到原节
            </NuxtLink>
          </div>
          <Question
            v-if="entry.question"
            :question="entry.question"
            :no="entry.meta.no || 1"
            :subject="entry.meta.subject"
            :section-id="entry.meta.sectionId"
            :section-title="entry.meta.sectionTitle"
            :page="entry.meta.page"
          />
          <div v-else class="missing-card shadow">
            <span>未能加载该题目数据（可能题库版本已更新）。</span>
            <button type="button" class="remove-btn" @click="removeBookmark(entry.meta.id)">
              移除
            </button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import type { BookmarkEntry, CatalogData, QuestionPageData } from '#shared/types'
import { questionPagePath, subjectCodes } from '#shared/question-bank'
import { stripCountSuffix } from '~/utils/catalog'

useHead({ title: '我的收藏 - 扶朕起来朕还能学' })

const { data: catalog } = useNuxtData<CatalogData>('question-catalog')
const { ready, bookmarks, removeBookmark, clearBookmarks } = usePracticeProgress()

const lessons = computed(() => catalog.value?.trees ?? [])
const selectedSubject = ref('全部')
const confirmClear = ref(false)
const loading = ref(false)
const pageCache = ref<Record<string, QuestionPageData | null>>({})
let clearTimer: ReturnType<typeof setTimeout> | undefined

const availableSubjects = computed(() => {
  const counts = new Map<string, number>()
  for (const item of bookmarks.value) {
    counts.set(item.subject, (counts.get(item.subject) ?? 0) + 1)
  }
  return Array.from(counts.entries()).map(([name, count]) => ({ name, count }))
})

const filteredBookmarks = computed(() => {
  if (selectedSubject.value === '全部') {
    return bookmarks.value
  }
  return bookmarks.value.filter((item) => item.subject === selectedSubject.value)
})

function cacheKeyOf(item: BookmarkEntry): string | null {
  const code = subjectCodes.get(item.subject)
  return code ? `${code}/${item.sectionId}/${item.page}` : null
}

const resolvedBookmarks = computed(() =>
  filteredBookmarks.value.map((meta) => {
    const key = cacheKeyOf(meta)
    const data = key ? pageCache.value[key] : null
    const question = data?.questions?.find((q) => q.id === meta.id) ?? null
    return { meta, question }
  })
)

async function loadNeededPages() {
  if (!ready.value || !bookmarks.value.length) {
    return
  }
  const keys = [
    ...new Set(
      bookmarks.value
        .map(cacheKeyOf)
        .filter((key): key is string => Boolean(key) && !(key! in pageCache.value))
    )
  ]
  if (!keys.length) {
    return
  }

  loading.value = true
  try {
    const entries = await Promise.all(
      keys.map(async (key): Promise<[string, QuestionPageData | null]> => {
        try {
          const data = await $fetch<QuestionPageData>(`/question-data/${key}.json`)
          return [key, data]
        } catch {
          return [key, null]
        }
      })
    )
    pageCache.value = {
      ...pageCache.value,
      ...Object.fromEntries(entries)
    }
  } finally {
    loading.value = false
  }
}

function handleClearAll() {
  if (!confirmClear.value) {
    confirmClear.value = true
    clearTimeout(clearTimer)
    clearTimer = setTimeout(() => {
      confirmClear.value = false
    }, 4000)
    return
  }
  clearTimeout(clearTimer)
  confirmClear.value = false
  clearBookmarks()
  selectedSubject.value = '全部'
}

watch(availableSubjects, (subjects) => {
  if (
    selectedSubject.value !== '全部' &&
    !subjects.some((item) => item.name === selectedSubject.value)
  ) {
    selectedSubject.value = '全部'
  }
})

watch(
  [ready, bookmarks],
  () => {
    loadNeededPages()
  },
  { immediate: true }
)

onBeforeUnmount(() => clearTimeout(clearTimer))
</script>

<style scoped>
.favorites-main {
  text-align: left;
  padding-bottom: 1.5rem;
}

.favorites-header {
  padding: 0.9rem 1.25rem;
  margin-bottom: 0.75rem;
}

.header-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

h1 {
  margin: 0;
  font-size: 1.4rem;
  font-weight: 500;
  color: var(--purple-dark);
}

.subtitle {
  margin: 0.3rem 0 0;
  font-size: 0.88rem;
  color: var(--text-muted);
}

.clear-btn {
  padding: 0.25rem 0.6rem;
  border: 0;
  border-radius: 2px;
  background: transparent;
  color: var(--text-muted);
  font-size: 0.84rem;
}

.clear-btn:hover,
.clear-btn.confirming {
  background: var(--danger-bg);
  color: var(--danger);
}

.filter-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 0.9rem;
  margin-top: 0.65rem;
}

.filter-tab {
  padding: 0.2rem 0;
  border: 0;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: var(--text-muted);
  font-size: 0.88rem;
}

.filter-tab.active {
  color: var(--purple-dark);
  border-bottom-color: var(--purple);
  font-weight: 600;
}

.state-box {
  padding: 2rem 1.25rem;
  text-align: center;
  color: var(--text-muted);
}

.empty-links {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 1rem;
}

.source-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.35rem 0.6rem;
  font-size: 0.82rem;
  color: var(--text-muted);
}

.source-bar a {
  color: var(--purple-dark);
  flex-shrink: 0;
}

.missing-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.85rem 1rem;
  margin-bottom: 0.85rem;
  font-size: 0.88rem;
  color: var(--text-muted);
}

.remove-btn {
  padding: 0.25rem 0.65rem;
  border: 0;
  border-radius: 2px;
  background: var(--danger-bg);
  color: var(--danger);
}
</style>
