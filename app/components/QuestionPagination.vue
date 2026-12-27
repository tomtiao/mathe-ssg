<template>
  <nav v-if="totalPages > 1" class="pagination-wrap" aria-label="题目分页">
    <div class="pagination">
      <NuxtLink
        v-if="current > 1"
        class="arrow"
        :to="linkToPage(current - 1)"
        rel="prev"
        aria-label="上一页"
        title="上一页 (←)"
      >
        <AppIcon name="chevron_left" />
      </NuxtLink>
      <button v-else class="arrow" type="button" disabled aria-label="上一页">
        <AppIcon name="chevron_left" />
      </button>

      <ul>
        <li
          v-for="item in items"
          :key="item.jump || item.page"
          :class="{ 'hide-compact': item.compactHidden }"
        >
          <span v-if="!item.jump && item.page === current" class="page" aria-current="page">{{
            item.page
          }}</span>
          <NuxtLink
            v-else
            class="page"
            :to="linkToPage(item.page)"
            :aria-label="item.jump ? `跳到第 ${item.page} 页` : `第 ${item.page} 页`"
          >
            <AppIcon v-if="item.jump" name="more_horiz" />
            <template v-else>{{ item.page }}</template>
          </NuxtLink>
        </li>
      </ul>

      <NuxtLink
        v-if="current < totalPages"
        class="arrow"
        :to="linkToPage(current + 1)"
        rel="next"
        aria-label="下一页"
        title="下一页 (→)"
      >
        <AppIcon name="chevron_right" />
      </NuxtLink>
      <button v-else class="arrow" type="button" disabled aria-label="下一页">
        <AppIcon name="chevron_right" />
      </button>
    </div>
    <p class="page-caption">第 {{ current }} / {{ totalPages }} 页</p>
  </nav>
</template>

<script setup lang="ts">
interface PaginationItem {
  page: number
  jump?: 'back' | 'forward'
  compactHidden: boolean
}

const props = defineProps<{
  current: number
  totalPages: number
  linkToPage: (page: number) => string
}>()

const windowSize = 5

const items = computed<PaginationItem[]>(() => {
  const { current, totalPages } = props
  if (totalPages <= windowSize + 2) {
    return Array.from({ length: totalPages }, (_, index) => {
      const page = index + 1
      return { page, compactHidden: false }
    })
  }

  const start = Math.min(Math.max(2, current - 2), totalPages - windowSize)
  const result: PaginationItem[] = [{ page: 1, compactHidden: false }]
  if (current - 1 >= windowSize - 1) {
    result.push({ page: Math.max(1, current - windowSize), jump: 'back', compactHidden: false })
  }
  for (let index = 0; index < windowSize; index++) {
    const page = start + index
    const distance = Math.abs(page - current)
    result.push({
      page,
      compactHidden: distance >= 2 && page !== 1 && page !== totalPages
    })
  }
  if (totalPages - current >= windowSize - 1) {
    result.push({
      page: Math.min(totalPages, current + windowSize),
      jump: 'forward',
      compactHidden: false
    })
  }
  result.push({ page: totalPages, compactHidden: false })
  return result
})
</script>

<style scoped>
.pagination-wrap {
  margin: 1.25rem 0 0.75rem;
}

.pagination,
ul {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.pagination {
  color: var(--text);
  font-size: 14px;
}

ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

.page,
.arrow {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: inherit;
  background: transparent;
  border: 0;
  border-radius: 2px;
  text-decoration: none;
}

.page {
  min-width: 36px;
  height: 36px;
  padding: 0 8px;
}

.arrow {
  width: 36px;
  height: 36px;
  padding: 0;
}

.app-icon {
  font-size: 20px;
}

[aria-current='page'] {
  color: #fff;
  background: var(--blue);
}

a:hover {
  background: var(--surface-hover);
  text-decoration: none;
}

button:disabled {
  opacity: 0.38;
  cursor: default;
}

.page-caption {
  margin: 0.35rem 0 0;
  font-size: 12px;
  color: var(--text-muted);
  text-align: center;
}

@media (max-width: 480px) {
  .pagination,
  ul {
    gap: 2px;
  }

  .hide-compact {
    display: none;
  }
}
</style>
