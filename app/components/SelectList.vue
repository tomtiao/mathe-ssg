<template>
  <div class="select-list">
    <AccordionSection
      v-for="chapter in chapters"
      :key="chapter.id"
      class="chapter"
      :title="stripCountSuffix(chapter.text)"
      :badge="chapterBadge(chapter.text)"
      :expanded="isExpanded(chapter.id)"
      @toggle="toggleChapter(chapter.id)"
    >
      <div
        v-for="section in chapter.children"
        :key="section.id"
        class="section-row"
        :class="{ 'is-empty': isEmpty(section) }"
      >
        <LinkItem
          class="section-link"
          :to="sectionLink(section)"
          :title="stripCountSuffix(section.text)"
          :badge="sectionBadge(section)"
          :muted="isEmpty(section)"
        />
        <NuxtLink
          v-if="sectionProgress(section.id)"
          :to="resumeLink(section.id)"
          class="resume-link"
        >
          续做第{{ sectionProgress(section.id).page }}页
        </NuxtLink>
      </div>
    </AccordionSection>
  </div>
</template>

<script setup>
import { questionPagePath } from '#shared/question-bank.mjs'
import { parseQuestionCount, stripCountSuffix } from '~/utils/catalog.js'

const props = defineProps({
  chapters: { type: Array, required: true },
  subject: { type: String, required: true },
  expandAll: Boolean
})

const { ready, getExpandedChapter, setExpandedChapter, getSectionProgress } = usePracticeProgress()

const localExpanded = ref(null)

const activeChapter = computed(() => {
  if (ready.value) {
    return getExpandedChapter(props.subject)
  }
  return localExpanded.value
})

function isExpanded (id) {
  return props.expandAll || activeChapter.value === id
}

function toggleChapter (id) {
  const next = activeChapter.value === id ? null : id
  localExpanded.value = next
  setExpandedChapter(props.subject, next)
}

function chapterBadge (text) {
  const count = parseQuestionCount(text)
  return count !== null ? `${count} 题` : ''
}

function getCount (section) {
  const parsed = parseQuestionCount(section.text)
  return parsed ?? (typeof section.count === 'number' ? section.count : null)
}

function isEmpty (section) {
  return getCount(section) === 0
}

function sectionBadge (section) {
  const count = getCount(section)
  if (count === 0) { return '暂无' }
  return count !== null ? `${count} 题` : ''
}

function sectionProgress (sectionId) {
  const info = getSectionProgress(props.subject, sectionId)
  return info && info.page > 0 ? info : null
}

function sectionLink (section) {
  return questionPagePath(props.subject, section.id, 1)
}

function resumeLink (sectionId) {
  const info = sectionProgress(sectionId)
  return questionPagePath(props.subject, sectionId, info?.page ?? 1)
}
</script>

<style scoped>
.select-list {
  text-align: left;
}

.section-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding-right: 1rem;
}

.section-link {
  flex: 1;
  min-width: 0;
  padding-left: 2rem;
}

.section-row.is-empty {
  opacity: 0.65;
}

.resume-link {
  flex-shrink: 0;
  font-size: 0.8rem;
  color: var(--purple-dark);
  white-space: nowrap;
}

@media (max-width: 600px) {
  .section-link {
    padding-left: 1.25rem;
  }
}
</style>
