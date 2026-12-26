<template>
  <div>
    <Bar :title="title">
      <AccordionSection title="题库" :expanded="showCourses" @toggle="showCourses = !showCourses">
        <LinkItem v-for="lesson in catalog.trees" :key="lesson.name" :to="'/lesson/' + lesson.name"
          icon="book" :title="lesson.name" />
      </AccordionSection>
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

      <QuestionPagination :current="current" :total-pages="bankPage.totalPages" :link-to-page="linkToPage" />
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
const showCourses = ref(false)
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

const linkToPage = page => questionPagePath(subject, sectionId, page)
</script>

<style scoped>
.empty {
  padding: 1.5rem;
}

.sections {
  display: flex;
  justify-content: center;
}

.sections a {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  max-width: 50%;
  min-height: 32px;
  padding: 0 8px;
  color: rgb(0 0 0 / 87%);
  font-size: 14px;
  line-height: 1.2rem;
  border-radius: 2px;
}

.sections a:hover {
  background: rgb(0 0 0 / 10%);
}

.sections .material-icons {
  flex: none;
}
</style>
