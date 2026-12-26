<template>
  <div class="select-list">
    <details v-for="chapter in chapters" :key="chapter.id" name="chapters">
      <summary>{{ chapter.text }}</summary>
      <LinkItem v-for="section in chapter.children" :key="section.id"
        :to="questionPagePath(subject, section.id)" :title="section.text" />
    </details>
  </div>
</template>

<script setup>
import { questionPagePath } from '#shared/question-bank.mjs'

defineProps({
  chapters: { type: Array, required: true },
  subject: { type: String, required: true }
})
</script>

<style scoped>
.select-list {
  text-align: left;
}

details {
  border-bottom: 1px solid #ded9e1;
}

summary {
  padding: 0.85rem 1rem;
  cursor: pointer;
}

details .link-item {
  padding-left: 2rem;
}
</style>
