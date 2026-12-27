<template>
  <article class="question" :class="cardStatusClass">
    <div class="question-container">
      <div class="question-bar">
        <div class="bar-left">
          <span class="badge">#{{ no }}</span>
          <span class="badge" :class="`diff-${difficulty.level}`">{{ difficulty.label }}</span>
        </div>

        <div class="bar-right">
          <button v-if="hasAttempted" type="button" class="text-tool" @click="resetAttempts">
            重做
          </button>
          <button
            v-if="canBookmark"
            type="button"
            class="icon-tool bookmark-btn"
            :class="{ active: bookmarked }"
            :aria-label="bookmarked ? '取消收藏' : '收藏本题'"
            :aria-pressed="bookmarked"
            :title="bookmarked ? '取消收藏' : '收藏本题'"
            @click="handleBookmark"
          >
            <AppIcon :name="bookmarked ? 'star' : 'star_border'" class="tool-icon" />
          </button>
        </div>
      </div>

      <div class="stem-block">
        <DraggableImg
          :src="stem.src"
          :width="stem.width"
          :height="stem.height"
          alt="题干"
          :loading="eagerStem ? 'eager' : 'lazy'"
          :fetchpriority="highPriorityStem ? 'high' : undefined"
          :img-scale="options.imgScale"
        />
      </div>

      <div class="options-block" role="group" :aria-label="`第 ${no} 题选项`">
        <DraggableImg
          v-for="(option, index) in question.options"
          :key="index"
          :src="option.src"
          :width="option.width"
          :height="option.height"
          :alt="`选项 ${OPTION_LABELS[index]}`"
          :option-label="OPTION_LABELS[index]"
          :loading="eagerOptions ? 'eager' : 'lazy'"
          :img-scale="options.imgScale"
          interactive
          :selected="attempts.includes(index)"
          :state="optionState(index, option)"
          :marked="Boolean(options.markAnswer && option.correct)"
          @select="selectOption(index, option)"
        />
      </div>

      <div v-if="showExplanation" class="explanation-block">
        <DraggableImg
          class="explanation"
          :src="explanation.src"
          :width="explanation.width"
          :height="explanation.height"
          alt="解析"
          :img-scale="options.imgScale"
        />
      </div>
    </div>

    <Crash v-if="!showExplanation" @click="toggleExplanation" />
    <button v-else class="hide-explanation" type="button" @click="toggleExplanation">
      收起解析
    </button>
  </article>
</template>

<script setup lang="ts">
import type {
  BulkExplanationCommand,
  QuestionImage,
  QuestionItem,
  QuestionOption,
  QuestionStatusPayload
} from '#shared/types'
import { formatDifficulty } from '~/utils/catalog'

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const

const props = withDefaults(
  defineProps<{
    question: QuestionItem
    no: number
    subject?: string
    sectionId?: string
    sectionTitle?: string
    page?: number
    eagerStem?: boolean
    eagerOptions?: boolean
    highPriorityStem?: boolean
    bulkExplanation?: BulkExplanationCommand | null
    resetSignal?: number
  }>(),
  {
    subject: '',
    sectionId: '',
    sectionTitle: '',
    page: 1,
    eagerStem: false,
    eagerOptions: false,
    highPriorityStem: false,
    bulkExplanation: null,
    resetSignal: 0
  }
)

const emit = defineEmits<{
  'status-change': [payload: QuestionStatusPayload]
}>()

const imageMeta = (value: QuestionImage | string | null | undefined): Partial<QuestionImage> =>
  typeof value === 'string' ? { src: value } : (value ?? {})
const stem = computed(() => imageMeta(props.question.stem))
const explanation = computed(() => imageMeta(props.question.explanation))
const difficulty = computed(() => formatDifficulty(props.question.diff))

const { options } = usePracticeOptions()
const { ready, isBookmarked, toggleBookmark } = usePracticeProgress()

const override = ref<boolean | null>(null)
const attempts = ref<number[]>([])

const showExplanation = computed(() => override.value ?? options.value.showAnswer)
const hasAttempted = computed(() => attempts.value.length > 0)
const solvedCorrectly = computed(() =>
  attempts.value.some((idx) => props.question.options[idx]?.correct)
)

const canBookmark = computed(() => Boolean(props.question.id && props.subject && props.sectionId))
const bookmarked = computed(() => ready.value && isBookmarked(props.question.id))

const cardStatusClass = computed(() => ({
  'is-correct': solvedCorrectly.value
}))

function optionState(index: number, option: QuestionOption): 'idle' | 'correct' | 'wrong' {
  if (!attempts.value.includes(index)) {
    return 'idle'
  }
  return option.correct ? 'correct' : 'wrong'
}

function emitStatus() {
  emit('status-change', {
    id: props.question.id,
    attempted: hasAttempted.value,
    correct: solvedCorrectly.value
  })
}

function selectOption(index: number, option: QuestionOption) {
  if (!attempts.value.includes(index)) {
    attempts.value = [...attempts.value, index]
  }
  if (!option.correct && options.value.autoExpandOnWrong && !showExplanation.value) {
    override.value = true
  }
  emitStatus()
}

function resetAttempts() {
  attempts.value = []
  emitStatus()
}

function toggleExplanation() {
  override.value = !showExplanation.value
}

function handleBookmark() {
  if (!canBookmark.value) {
    return
  }
  toggleBookmark({
    id: props.question.id,
    subject: props.subject,
    sectionId: props.sectionId,
    sectionTitle: props.sectionTitle,
    page: props.page,
    no: props.no,
    diff: props.question.diff
  })
}

watch(
  () => props.bulkExplanation?.seq,
  () => {
    if (props.bulkExplanation) {
      override.value = props.bulkExplanation.open
    }
  }
)

watch(
  () => props.resetSignal,
  () => {
    attempts.value = []
    override.value = null
    emitStatus()
  }
)
</script>

<style scoped>
.question {
  margin: 0 auto 0.85rem;
}

.question-container {
  width: 100%;
  background: var(--surface-solid);
  box-shadow: var(--shadow-sm);
}

.question.is-correct .question-bar {
  box-shadow: inset 3px 0 0 var(--success-border);
}

.question-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.45rem 0.6rem;
}

.bar-left,
.bar-right {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.badge {
  display: inline-flex;
  align-items: center;
  min-height: 18px;
  padding: 0 6px;
  color: #fff;
  background: var(--blue);
  font-size: 12px;
  line-height: 18px;
  border-radius: 3px;
}

.diff-easy {
  background: #4caf50;
}
.diff-medium {
  background: #ff9800;
}
.diff-hard {
  background: #f44336;
}
.diff-default {
  background: #607d8b;
}

.text-tool {
  padding: 0.15rem 0.4rem;
  border: 0;
  background: transparent;
  color: var(--text-muted);
  font-size: 12px;
}

.text-tool:hover {
  color: var(--purple-dark);
}

.icon-tool {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--text-muted);
}

.icon-tool:hover {
  background: var(--surface-hover);
  color: var(--text);
}

.tool-icon {
  font-size: 18px;
}

.bookmark-btn.active {
  color: #f59e0b;
}

.stem-block {
  border-top: 1px dashed var(--border);
}

.options-block > * {
  border-top: 1px dashed var(--border);
}

.explanation-block {
  border-top: 1px dashed var(--border);
}

.hide-explanation {
  width: 100%;
  min-height: 38px;
  padding: 0.4rem;
  color: var(--purple-dark);
  background: var(--surface-solid);
  border: 1px solid var(--border);
  border-top: 1px dashed var(--border);
  font-size: 0.9rem;
}

.hide-explanation:hover {
  background: var(--purple-soft);
}
</style>
