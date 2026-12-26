<template>
  <div>
    <Bar :title="title">
      <details class="drawer-lessons">
        <summary>题库</summary>
        <LinkItem v-for="lesson in catalog.trees" :key="lesson.name" :to="'/lesson/' + lesson.name"
          icon="book" :title="lesson.name" />
      </details>
      <hr>
      <LinkItem v-for="item in sections" :key="item.id"
        :to="questionPagePath(subject, item.id)" :title="item.text" />
      <hr>
      <LinkItem to="/" icon="home" title="主页" />
    </Bar>

    <main class="app-container">
      <Question v-for="(question, index) in bankPage.questions" :key="question.id"
        :question="question" :no="bankPage.offset + index + 1" :eager-stem="index === 0" />
      <p v-if="!bankPage.questions.length" class="empty">本小节暂无题目</p>

      <nav v-if="bankPage.totalPages > 1" class="pagination" aria-label="题目分页">
        <NuxtLink v-if="current > 1" :to="linkToPage(current - 1)" rel="prev">上一页</NuxtLink>
        <template v-for="page in visiblePages" :key="page">
          <span v-if="page === current" aria-current="page">{{ page }}</span>
          <NuxtLink v-else :to="linkToPage(page)" :aria-label="`第 ${page} 页`">{{ page }}</NuxtLink>
        </template>
        <NuxtLink v-if="current < bankPage.totalPages" :to="linkToPage(current + 1)" rel="next">下一页</NuxtLink>
      </nav>
      <nav v-if="previous || next" class="sections" aria-label="相邻小节">
        <NuxtLink v-if="previous" :to="questionPagePath(subject, previous.id)">
          <span class="material-icons" aria-hidden="true">keyboard_arrow_left</span>
          {{ previous.text }}
        </NuxtLink>
        <NuxtLink v-if="next" :to="questionPagePath(subject, next.id)">
          {{ next.text }}
          <span class="material-icons" aria-hidden="true">keyboard_arrow_right</span>
        </NuxtLink>
      </nav>
    </main>
  </div>
</template>

<script setup>
import { questionPagePath, subjectCodes } from '#shared/question-bank.mjs'

definePageMeta({ key: route => route.path })

const route = useRoute()
const { data: catalog } = useNuxtData('question-catalog')
const { tk: subject, tid: sectionId, page } = route.params
const current = Number(String(page).replace(/\.html$/, ''))
const course = catalog.value?.trees.find(lesson => lesson.name === subject)
const sections = course?.data.find(chapter => chapter.children.some(item => item.id === sectionId))?.children ?? []
const index = sections.findIndex(item => item.id === sectionId)
if (index === -1 || !Number.isSafeInteger(current) || current < 1) {
  throw createError({ statusCode: 404, statusMessage: 'Question page not found' })
}
const previous = sections[index - 1]
const next = sections[index + 1]
const title = `${sections[index].text} - ${subject} - 扶朕起来朕还能学`
useHead({ title })

const key = `${subjectCodes.get(subject)}/${sectionId}/${current}`
const { data: bankPage, error } = await useAsyncData(`question-page:${key}`, () =>
  $fetch(`/question-data/${key}.json`))
if (error.value || !bankPage.value) {
  throw createError({ statusCode: error.value?.statusCode || 404, statusMessage: 'Question data unavailable' })
}

const firstPage = Math.max(1, Math.min(current - 2, bankPage.value.totalPages - 4))
const lastPage = Math.min(firstPage + 4, bankPage.value.totalPages)
const visiblePages = Array.from({ length: lastPage - firstPage + 1 }, (_, index) => firstPage + index)
const linkToPage = page => questionPagePath(subject, sectionId, page)
</script>

<style scoped>
.empty {
  padding: 1.5rem;
}

.pagination, .sections {
  display: flex;
  justify-content: center;
  gap: 0.4rem;
  flex-wrap: wrap;
  padding: 0.6rem;
}

.pagination a, .pagination span, .sections a {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 2.3rem;
  min-width: 2.1rem;
  padding: 0.35rem 0.6rem;
  color: #6a1b9a;
  background: #fff;
  border-radius: 3px;
  text-decoration: none;
}

.pagination [aria-current] {
  color: white;
  background: var(--purple);
}

.sections a {
  max-width: 48%;
}

.drawer-lessons summary {
  padding: 0.8rem 1rem;
  cursor: pointer;
}
</style>
