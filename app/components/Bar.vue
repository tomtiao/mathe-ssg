<template>
  <div id="bar">
    <header class="toolbar" :class="{ 'toolbar-hidden': !visible }">
      <button
        type="button"
        class="icon-btn"
        aria-label="打开菜单"
        aria-haspopup="dialog"
        @click="openMenu"
      >
        <AppIcon name="menu" />
      </button>
      <button
        v-if="!hideBack"
        type="button"
        class="icon-btn"
        aria-label="返回上一页"
        @click="goBack"
      >
        <AppIcon name="undo" />
      </button>
      <span class="title">{{ title }}</span>
      <button
        type="button"
        class="icon-btn theme-btn"
        :aria-label="themeAriaLabel"
        :title="themeAriaLabel"
        @click="cycleTheme"
      >
        <AppIcon :name="themeIcon" />
      </button>
    </header>
    <dialog ref="drawer" class="drawer" aria-label="站点导航" @click.self="closeMenu">
      <div class="drawer-header">
        <span class="drawer-title">扶朕起来朕还能学</span>
        <button
          type="button"
          class="icon-btn drawer-close"
          aria-label="关闭菜单"
          @click="closeMenu"
        >
          <AppIcon name="close" />
        </button>
      </div>
      <nav class="navigation" @click="closeOnLink">
        <slot>
          <LinkItem to="/" icon="home" title="主页" />
          <hr />
          <LinkItem
            v-for="lesson in lessons"
            :key="lesson.name"
            :to="'/lesson/' + lesson.name"
            :icon="getSubjectMeta(lesson.name).icon"
            :title="lesson.name"
          />
          <hr />
        </slot>
        <LinkItem
          to="/favorites"
          icon="star"
          title="我的收藏"
          :badge="bookmarkBadge"
          :badge-accent="Boolean(bookmarkBadge)"
        />
        <LinkItem to="/settings" icon="settings" title="设置" />
        <LinkItem to="/about" icon="info" title="关于" />
      </nav>
    </dialog>
  </div>
</template>

<script setup lang="ts">
import type { CatalogData } from '#shared/types'
import { getSubjectMeta } from '~/utils/catalog'

const props = withDefaults(
  defineProps<{
    title?: string
    backTo?: string
    hideBack?: boolean
  }>(),
  {
    title: '扶朕起来朕还能学',
    backTo: '/',
    hideBack: false
  }
)

const route = useRoute()
const router = useRouter()
const { data: catalog } = useNuxtData<CatalogData>('question-catalog')
const { options, cycleTheme } = usePracticeOptions()
const { ready, bookmarks } = usePracticeProgress()

const FALLBACK_LESSONS: ReadonlyArray<{ name: string }> = [
  { name: '高等数学' },
  { name: '概率统计' },
  { name: '线性代数' },
  { name: '复变函数' }
]
const lessons = computed(() =>
  catalog.value?.trees?.length ? catalog.value.trees : FALLBACK_LESSONS
)
const drawer = ref<HTMLDialogElement | null>(null)
const visible = ref(true)
let lastScrollPosition = 0

const bookmarkBadge = computed(() =>
  ready.value && bookmarks.value.length > 0 ? String(bookmarks.value.length) : ''
)

const themeIcon = computed(() => {
  if (options.value.theme === 'dark') {
    return 'dark_mode'
  }
  if (options.value.theme === 'light') {
    return 'light_mode'
  }
  return 'brightness_auto'
})

const themeAriaLabel = computed(() => {
  if (options.value.theme === 'dark') {
    return '当前：深色模式（点击切换）'
  }
  if (options.value.theme === 'light') {
    return '当前：浅色模式（点击切换）'
  }
  return '当前：跟随系统主题（点击切换）'
})

async function openMenu() {
  if (!drawer.value) {
    return
  }
  visible.value = true
  drawer.value.classList.remove('no-transition')
  drawer.value.showModal()
  await nextTick()
  const active = drawer.value.querySelector('[aria-current="page"], .is-active')
  active?.scrollIntoView({ block: 'center', behavior: 'instant' })
}

function closeMenu() {
  drawer.value?.close()
}

function closeOnLink(event: MouseEvent) {
  const target = event.target as Element | null
  if (target?.closest('a')) {
    drawer.value?.classList.add('no-transition')
    closeMenu()
  }
}

function goBack() {
  if (typeof window !== 'undefined' && window.history.state?.back) {
    router.back()
  } else {
    navigateTo(props.backTo || '/')
  }
}

function handleScroll() {
  if (drawer.value?.open) {
    visible.value = true
    return
  }
  const position = window.scrollY
  const delta = position - lastScrollPosition
  if (position < 120 || delta < -8) {
    visible.value = true
  } else if (delta > 12) {
    visible.value = false
  }
  lastScrollPosition = position
}

watch(() => route.path, closeMenu)
onMounted(() => window.addEventListener('scroll', handleScroll, { passive: true }))
onUnmounted(() => window.removeEventListener('scroll', handleScroll))
</script>

<style scoped>
.toolbar {
  position: fixed;
  z-index: 30;
  inset: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 2px;
  height: var(--toolbar-height);
  padding: 0 8px;
  background: var(--purple);
  color: #fff;
  text-align: left;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  view-transition-name: app-toolbar;
  transform: translateY(0);
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
}

.toolbar-hidden {
  transform: translateY(-100%);
}

.icon-btn {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: inherit;
  transition: background-color 140ms ease;
}

.icon-btn:hover,
.icon-btn:focus-visible {
  background: rgba(255, 255, 255, 0.16);
}

.theme-btn {
  margin-left: auto;
}

.theme-btn .app-icon {
  font-size: 21px;
}

.title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 0 6px;
  font-size: 17px;
  font-weight: 600;
  line-height: var(--toolbar-height);
}

@media (min-width: 600px) {
  .title {
    font-size: 19px;
  }
}

.drawer {
  inset: 0 auto 0 0;
  margin: 0;
  padding: 0;
  border: none;
  width: min(300px, 86vw);
  max-width: none;
  height: 100%;
  max-height: none;
  flex-direction: column;
  color: var(--text);
  background: var(--surface-solid);
  text-align: left;
  box-shadow: 4px 0 24px rgba(0, 0, 0, 0.28);
  overflow: hidden;
  transform: translateX(-100%);
  transition:
    transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
    display 240ms allow-discrete,
    overlay 240ms allow-discrete;
}

.drawer[open] {
  display: flex;
  transform: translateX(0);
}

.drawer.no-transition,
.drawer.no-transition::backdrop {
  transition: none;
}

.drawer::backdrop {
  background: rgba(0, 0, 0, 0.48);
  opacity: 0;
  transition:
    opacity 240ms ease-in-out,
    display 240ms allow-discrete,
    overlay 240ms allow-discrete;
}

.drawer[open]::backdrop {
  opacity: 1;
}

@starting-style {
  .drawer[open] {
    transform: translateX(-100%);
  }

  .drawer[open]::backdrop {
    opacity: 0;
  }
}

.drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
  min-height: var(--toolbar-height);
  padding: 0 6px 0 16px;
  background: var(--purple);
  color: #fff;
}

.drawer-title {
  font-size: 16px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.drawer-close {
  color: #fff;
}

.navigation {
  flex: 1;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 8px 0 20px;
}

.navigation hr {
  margin: 6px 12px;
}

@media (prefers-reduced-motion: reduce) {
  .toolbar,
  .drawer,
  .drawer::backdrop {
    transition: none;
  }
}
</style>
