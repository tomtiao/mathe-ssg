<template>
  <div>
    <Bar :title="title" />
    <main class="app-container shadow">
      <h1 class="hint">选择章节</h1>
      <hr>
      <SelectList :chapters="lesson.data" :subject="lesson.name" />
    </main>
  </div>
</template>

<script setup>
definePageMeta({ key: route => route.path })

const route = useRoute()
const { data: catalog } = useNuxtData('question-catalog')
const lesson = computed(() => catalog.value?.trees.find(course =>
  course.name === String(route.params.lessonName).replace(/\.html$/, '')))
if (!lesson.value) {
  throw createError({ statusCode: 404, statusMessage: 'Subject not found' })
}

const title = computed(() => `${lesson.value?.name ?? ''} - 扶朕起来朕还能学`)
useHead({ title })
</script>

<style scoped>
.hint {
  color: purple;
  font-size: 1.5rem;
  font-weight: normal;
  margin: 0;
  padding: 1rem 1rem 0.25rem;
  text-align: left;
}
</style>
