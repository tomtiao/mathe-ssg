<template>
  <div class="home">
    <Bar title="主页 - 扶朕起来朕还能学" hide-back />
    <main class="app-container shadow">
      <div class="home-container">
        <h1>扶朕起来朕还能学</h1>
        <hr />
        <p>
          欢迎使用！这里提供东北大学数学机试的题库。<template v-if="update"
            >最后更新于 <time>{{ update }}</time>。</template
          >
          <br />如有任何BUG或建议，请反馈给我的邮箱：
          <a href="mailto:dmzitnzc@gmail.com">dmzitnzc@gmail.com</a>。 <br />友情链接：
          <a href="https://neu.haizs.net/mathe/">NEU-Mathe</a>。
        </p>

        <div v-if="(showResume && lastVisit) || showBookmarks" class="resume-strip">
          <NuxtLink v-if="showResume && lastVisit" :to="resumePath" class="resume-link">
            继续上次：{{ lastVisit.subject }} · {{ stripCountSuffix(lastVisit.sectionTitle) }}（第
            {{ lastVisit.page }} 页）
          </NuxtLink>
          <NuxtLink v-if="showBookmarks" to="/favorites" class="bookmark-link">
            我的收藏（{{ bookmarks.length }}）
          </NuxtLink>
        </div>

        <nav v-if="subjectItems.length" class="subject-row" aria-label="选择题库">
          <NuxtLink
            v-for="item in subjectItems"
            :key="item.name"
            :to="'/lesson/' + item.name"
            class="subject-item"
          >
            <span class="subject-name">{{ item.name }}</span>
            <span class="subject-count">{{ item.questionCount }} 题</span>
          </NuxtLink>
        </nav>
        <p v-else class="empty-catalog">当前未加载题库数据，请通过 SQLite 题库脚本启动或构建。</p>

        <hr />
        <p class="guide-title">使用说明：</p>
        <ul class="guide-list">
          <li>点击上方学科或左上角 <AppIcon name="menu" class="inline-icon" /> 选择题库</li>
          <li>过长的公式图片可以左右拖拽查看（边缘渐隐表示还有内容）</li>
          <li>直接点击选项图片即可判题，已试过的选项会保留对错标记</li>
          <li>点击题目下方的「查看解析」，或点题头星标收藏难题</li>
          <li>桌面端可用键盘 ← / → 键翻页，右上角切换浅色 / 深色主题</li>
        </ul>
        <p>推荐使用 <a href="https://www.google.com/chrome/">Chrome</a> 访问本站。</p>
        <hr />
        <p class="closing">祝大家学有所成！</p>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import type { CatalogData } from '#shared/types'
import { questionPagePath } from '#shared/question-bank'
import { getSubjectStats, stripCountSuffix } from '~/utils/catalog'

useHead({ title: '主页 - 扶朕起来朕还能学' })

const { data: catalog } = useNuxtData<CatalogData>('question-catalog')
const { ready, lastVisit, bookmarks } = usePracticeProgress()

const subjectItems = computed(() =>
  (catalog.value?.trees ?? []).map((lesson) => ({
    name: lesson.name,
    questionCount: getSubjectStats(lesson).questionCount
  }))
)

const update = computed(() =>
  catalog.value?.update
    ? new Date(catalog.value.update).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })
    : ''
)

const showResume = computed(() => ready.value && Boolean(lastVisit.value?.sectionId))
const showBookmarks = computed(() => ready.value && bookmarks.value.length > 0)

const resumePath = computed(() => {
  if (!lastVisit.value) {
    return '/'
  }
  return questionPagePath(lastVisit.value.subject, lastVisit.value.sectionId, lastVisit.value.page)
})
</script>

<style scoped>
time {
  color: var(--warn);
}

.home-container {
  padding: 0.5rem 2.5rem 1.25rem;
  text-align: left;
  font-size: 1.05rem;
}

h1 {
  margin: 0.75rem 0 0.5rem;
  font-size: 1.75rem;
}

p {
  margin: 0.65rem 0;
}

.resume-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 1rem;
  margin: 0.9rem 0;
  padding: 0.55rem 0.85rem;
  background: var(--purple-soft);
  border-left: 3px solid var(--purple);
  font-size: 0.95rem;
}

.resume-link,
.bookmark-link {
  color: var(--purple-dark);
  font-weight: 500;
}

.subject-row {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.6rem;
  margin: 1rem 0 0.85rem;
}

.subject-item {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  padding: 0.7rem 0.9rem;
  background: var(--surface-solid);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  color: var(--text);
  text-decoration: none;
  transition:
    background-color 140ms ease,
    border-color 140ms ease;
}

.subject-item:hover {
  background: var(--purple-soft);
  border-color: var(--purple);
  color: var(--purple-dark);
  text-decoration: none;
}

.subject-name {
  font-size: 1rem;
  font-weight: 600;
}

.subject-count {
  font-size: 0.82rem;
  color: var(--text-muted);
}

.guide-title {
  margin-bottom: 0.35rem;
}

.guide-list {
  margin: 0.35rem 0 0.75rem;
  padding-left: 1.4rem;
}

.guide-list li {
  margin: 0.25rem 0;
}

.inline-icon {
  font-size: 1.15em;
  vertical-align: -3px;
}

.closing {
  margin-bottom: 0.25rem;
}

.empty-catalog {
  margin: 1rem 0 0.85rem;
  color: var(--text-muted);
  font-size: 0.92rem;
}

@media (max-width: 680px) {
  .home-container {
    padding: 0.35rem 0.9rem 1rem;
    font-size: 1rem;
  }

  .subject-row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
