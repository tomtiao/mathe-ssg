<template>
  <nav v-if="totalPages > 1" class="pagination" aria-label="题目分页">
    <NuxtLink v-if="current > 1" class="arrow" :to="linkToPage(current - 1)" rel="prev" aria-label="上一页">
      <span class="material-icons" aria-hidden="true">chevron_left</span>
    </NuxtLink>
    <button v-else class="arrow" type="button" disabled aria-label="上一页">
      <span class="material-icons" aria-hidden="true">chevron_left</span>
    </button>

    <ul>
      <li v-for="item in items" :key="item.jump || item.page">
        <span v-if="!item.jump && item.page === current" class="page" aria-current="page">{{ item.page }}</span>
        <NuxtLink v-else class="page" :to="linkToPage(item.page)"
          :aria-label="item.jump ? `跳到第 ${item.page} 页` : `第 ${item.page} 页`">
          <span v-if="item.jump" class="material-icons" aria-hidden="true">more_horiz</span>
          <template v-else>{{ item.page }}</template>
        </NuxtLink>
      </li>
    </ul>

    <NuxtLink v-if="current < totalPages" class="arrow" :to="linkToPage(current + 1)" rel="next" aria-label="下一页">
      <span class="material-icons" aria-hidden="true">chevron_right</span>
    </NuxtLink>
    <button v-else class="arrow" type="button" disabled aria-label="下一页">
      <span class="material-icons" aria-hidden="true">chevron_right</span>
    </button>
  </nav>
</template>

<script setup>
const props = defineProps({
  current: { type: Number, required: true },
  totalPages: { type: Number, required: true },
  linkToPage: { type: Function, required: true }
})

const windowSize = 5

const items = computed(() => {
  const { current, totalPages } = props
  if (totalPages <= windowSize + 2) {
    return Array.from({ length: totalPages }, (_, index) => ({ page: index + 1 }))
  }

  const start = Math.min(Math.max(2, current - 2), totalPages - windowSize)
  const result = [{ page: 1 }]
  if (current - 1 >= windowSize - 1) {
    result.push({ page: Math.max(1, current - windowSize), jump: 'back' })
  }
  result.push(...Array.from({ length: windowSize }, (_, index) => ({ page: start + index })))
  if (totalPages - current >= windowSize - 1) {
    result.push({ page: Math.min(totalPages, current + windowSize), jump: 'forward' })
  }
  result.push({ page: totalPages })
  return result
})
</script>

<style scoped>
.pagination, ul {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.pagination {
  color: rgb(0 0 0 / 87%);
  font-size: 14px;
}

ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

.page, .arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  color: inherit;
  background: transparent;
  border: 0;
  border-radius: 2px;
}

.page {
  min-width: 32px;
  height: 32px;
  padding: 0 8px;
}

.arrow {
  width: 28px;
  height: 28px;
  padding: 0;
}

.material-icons {
  font-size: 20px;
}

[aria-current] {
  color: white;
  background: #2196f3;
}

a:hover {
  background: rgb(0 0 0 / 10%);
}

a:active {
  background: rgb(0 0 0 / 18%);
}

button:disabled {
  color: rgb(0 0 0 / 38%);
  cursor: default;
}

@media (max-width: 430px) {
  .pagination, ul {
    gap: 2px;
  }

  .page {
    min-width: 26px;
    padding-inline: 3px;
  }
}
</style>
