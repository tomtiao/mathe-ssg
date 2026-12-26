<template>
  <article class="question">
    <div class="question-container">
      <div class="question-bar">
        <span class="badge">#{{ no }}</span>
        <span class="badge" :class="question.diff">{{ question.diff }}</span>
      </div>
      <DraggableImg :src="question.stem" alt="题干" :loading="eagerStem ? 'eager' : 'lazy'"
        :is-answer="-1" :img-scale="options.imgScale" />
      <DraggableImg v-for="(option, index) in question.options" :key="index"
        :src="option.src" :alt="'选项 ' + 'ABCD'[index]" :is-answer="Number(option.correct)"
        :img-scale="options.imgScale" :green="options.markAnswer && option.correct" />
      <DraggableImg v-if="showExplanation" class="explanation"
        :src="question.explanation" alt="解析" :is-answer="-1"
        :img-scale="options.imgScale" pointer @click="toggleExplanation" />
    </div>
    <Crash v-if="!showExplanation" @click="toggleExplanation" />
    <button v-else class="hide-explanation" type="button" @click="toggleExplanation">收起解析</button>
  </article>
</template>

<script setup>
defineProps({
  question: { type: Object, required: true },
  no: { type: Number, required: true },
  eagerStem: Boolean
})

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
  min-height: 1.4rem;
  padding: 0.15rem 0.5rem;
  color: white;
  background: #7b1fa2;
  font-size: 0.85rem;
  border-radius: 0.75rem;
}

.badge.Easy { background: #2e7d32; }
.badge.Averge { background: #ac5700; }
.badge.Hard { background: #c62828; }

.hide-explanation {
  width: 100%;
  padding: 0.45rem;
  color: #6a1b9a;
  background: white;
  border: 1px solid #ded9e1;
}
</style>
