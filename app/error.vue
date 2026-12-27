<template>
  <div id="app">
    <Bar title="扶朕起来朕还能学" back-to="/" />
    <main class="app-container shadow error-sheet">
      <p class="error-code">{{ error?.statusCode || 500 }}</p>
      <h1>{{ heading }}</h1>
      <p class="error-desc">{{ description }}</p>
      <div class="error-actions">
        <button type="button" class="btn-link" @click="goHome">返回首页</button>
        <button type="button" class="btn-link" @click="goBack">返回上一页</button>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app'

const props = withDefaults(defineProps<{ error?: Partial<NuxtError> }>(), {
  error: () => ({})
})

const is404 = computed(() => props.error?.statusCode === 404)
const heading = computed(() => (is404.value ? '找不到这个页面' : '页面加载出了点问题'))
const description = computed(() =>
  is404.value
    ? '可能链接地址有误，或者对应章节/题页不存在。'
    : props.error?.statusMessage || '请稍后重试，或先返回首页继续刷题。'
)

useHead({ title: computed(() => `${props.error?.statusCode || 500} - 扶朕起来朕还能学`) })

const { initialize: initOptions } = usePracticeOptions()
const { initialize: initProgress } = usePracticeProgress()
onMounted(() => {
  initOptions()
  initProgress()
})

function goHome() {
  clearError({ redirect: '/' })
}

function goBack() {
  if (typeof window !== 'undefined' && window.history.length > 1) {
    clearError()
    window.history.back()
  } else {
    clearError({ redirect: '/' })
  }
}
</script>

<style scoped>
.error-sheet {
  padding: 4rem 1.5rem;
  text-align: center;
}

.error-code {
  margin: 0;
  font-size: 3rem;
  font-weight: 600;
  color: var(--purple-dark);
}

h1 {
  margin: 0.5rem 0;
  font-size: 1.3rem;
  font-weight: 500;
}

.error-desc {
  margin: 0 0 1.25rem;
  color: var(--text-muted);
}

.error-actions {
  display: flex;
  justify-content: center;
  gap: 1rem;
}

.btn-link {
  padding: 0.45rem 1rem;
  border: 1px solid var(--border);
  border-radius: 2px;
  background: transparent;
  color: var(--purple-dark);
}

.btn-link:hover {
  background: var(--purple-soft);
}
</style>
