<template>
  <article class="question">
    <div class="question-container">
      <div class="question-bar">
        <span class="badge">#{{ no }}</span>
        <span class="badge" :class="question.diff">{{ question.diff }}</span>
      </div>
      <DraggableImg
        :src="stem.src"
        :width="stem.width"
        :height="stem.height"
        alt="题干"
        :loading="eagerStem ? 'eager' : 'lazy'"
        :fetchpriority="highPriorityStem ? 'high' : undefined"
        :is-answer="-1"
        :img-scale="options.imgScale"
      />
      <DraggableImg
        v-for="(option, index) in question.options"
        :key="index"
        :src="option.src"
        :width="option.width"
        :height="option.height"
        :alt="'选项 ' + 'ABCD'[index]"
        :loading="eagerOptions ? 'eager' : 'lazy'"
        :is-answer="Number(option.correct)"
        :img-scale="options.imgScale"
        :green="options.markAnswer && option.correct"
      />
      <DraggableImg
        v-if="showExplanation"
        class="explanation"
        :src="explanation.src"
        :width="explanation.width"
        :height="explanation.height"
        alt="解析"
        :is-answer="-1"
        :img-scale="options.imgScale"
        pointer
        @click="toggleExplanation"
      />
    </div>
    <Crash v-if="!showExplanation" @click="toggleExplanation" />
    <button v-else class="hide-explanation" type="button" @click="toggleExplanation">收起解析</button>
  </article>
</template>

<script setup>
const props = defineProps({
  question: { type: Object, required: true },
  no: { type: Number, required: true },
  eagerStem: Boolean,
  eagerOptions: Boolean,
  highPriorityStem: Boolean
})

const imageMeta = value => (typeof value === 'string' ? { src: value } : (value ?? {}))
const stem = computed(() => imageMeta(props.question.stem))
const explanation = computed(() => imageMeta(props.question.explanation))

const { options } = usePracticeOptions()
const override = ref(null)
const showExplanation = computed(() => override.value ?? options.value.showAnswer)

function toggleExplanation () {
  override.value = !showExplanation.value
}
</script>

<style scoped>
.question {
  margin: 0 auto 0.75rem;
}

.question-container {
  width: 100%;
  background: white;
  box-shadow: 0 2px 4px #0003;
}

.question-container > * + * {
  border-top: 1px dashed #999;
}

.question-bar {
  display: flex;
  gap: 0.5rem;
  padding: 0.5rem;
  text-align: left;
}

.badge {
  display: inline-flex;
  align-items: center;
  min-height: 18px;
  padding: 0 6px;
  color: white;
  background: #2196f3;
  font-family: Avenir, Helvetica, Arial, sans-serif;
  font-size: 12px;
  line-height: 18px;
  border-radius: 3px;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.badge.Easy { background: #4caf50; }
.badge.Averge { background: #ff9800; }
.badge.Hard { background: #f44336; }

.hide-explanation {
  width: 100%;
  padding: 0.45rem;
  color: #6a1b9a;
  background: white;
  border: 1px solid #ded9e1;
}
</style>
