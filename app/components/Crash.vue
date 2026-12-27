<template>
  <button ref="rootEl" type="button" class="crash-container">
    <span class="crash-label">查看解析</span>
    <span class="crash" :style="{ 'clip-path': shape }" aria-hidden="true" />
  </button>
</template>

<script setup lang="ts">
const rootEl = ref<HTMLButtonElement | null>(null)
const shape = ref('polygon(0 0, 100% 0, 100% 96%, 77% 4%, 70% 100%, 45% 10%, 20% 97%, 0 8%)')

onMounted(() => {
  const randomBetween = (min: number, max: number) => Math.random() * (max - min) + min
  const wid = rootEl.value?.clientWidth || 320
  const vertexNumber = Math.max(4, Math.round(wid / 60))
  const buf = ['100% 0', '0 0']
  for (let i = 0; i < vertexNumber + 1; i++) {
    const xmin = (i / vertexNumber) * 100
    const xmax = ((i + 1) / vertexNumber) * 100
    if (i % 2 === 0) {
      buf.push(`${randomBetween(xmin, xmax)}% ${randomBetween(90, 100)}%`)
    } else {
      buf.push(`${randomBetween(xmin, xmax)}% ${randomBetween(30, 40)}%`)
    }
  }
  shape.value = `polygon(${buf.join(',')})`
})
</script>

<style scoped>
.crash-container {
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--text);
  font: inherit;
  font-size: 0.92rem;
  cursor: pointer;
  filter: drop-shadow(0 2px 1px rgba(0, 0, 0, 0.1));
}

.crash-container:hover .crash-label,
.crash-container:hover .crash {
  background: var(--purple-soft);
  color: var(--purple-dark);
}

.crash-label {
  display: block;
  padding-top: 0.35rem;
  background: var(--surface-solid);
  border-top: 1px dashed var(--border);
  transition:
    background-color 140ms ease,
    color 140ms ease;
}

.crash {
  display: block;
  background: var(--surface-solid);
  width: 100%;
  height: 1.75rem;
  cursor: pointer;
  transition: background-color 140ms ease;
}

@media (prefers-reduced-motion: reduce) {
  .crash-label,
  .crash {
    transition: none;
  }
}
</style>
