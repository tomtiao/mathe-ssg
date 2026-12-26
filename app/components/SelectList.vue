<template>
  <div class="select-list">
    <AccordionSection
      v-for="chapter in chapters"
      :key="chapter.id"
      class="chapter"
      :title="chapter.text"
      :expanded="expandedChapter === chapter.id"
      @toggle="expandedChapter = expandedChapter === chapter.id ? null : chapter.id"
    >
      <LinkItem v-for="section in chapter.children" :key="section.id"
        :to="questionPagePath(subject, section.id)" :title="section.text" />
    </AccordionSection>
  </div>
</template>

<script setup>
import { questionPagePath } from '#shared/question-bank.mjs'

defineProps({
  chapters: { type: Array, required: true },
  subject: { type: String, required: true }
})

const expandedChapter = ref(null)
</script>

<style scoped>
.select-list {
  text-align: left;
}

.chapter .link-item {
  padding-left: 2rem;
}
</style>
