<template>
  <div id="bar">
    <header v-show="visible" class="toolbar">
      <button type="button" aria-label="打开菜单" aria-haspopup="dialog" @click="drawer.showModal()">
        <span class="material-icons" aria-hidden="true">menu</span>
      </button>
      <button type="button" aria-label="返回上一页" @click="router.back()">
        <span class="material-icons" aria-hidden="true">undo</span>
      </button>
      <span class="title">{{ title }}</span>
    </header>
    <dialog ref="drawer" class="drawer" aria-label="站点导航" @click.self="closeMenu">
      <nav class="navigation" @click="closeOnLink">
        <slot>
          <LinkItem to="/" icon="home" title="主页" />
          <hr>
          <LinkItem v-for="lesson in lessons" :key="lesson.name" :to="'/lesson/' + lesson.name"
            icon="book" :title="lesson.name" />
          <hr>
        </slot>
        <LinkItem to="/settings" icon="settings" title="设置" />
        <LinkItem to="/about" icon="info" title="关于" />
      </nav>
    </dialog>
  </div>
</template>

<script setup>
defineProps({ title: { type: String, default: '扶朕起来朕还能学' } })

const route = useRoute()
const router = useRouter()
const { data: catalog } = useNuxtData('question-catalog')
const lessons = computed(() => catalog.value?.trees ?? [])
const drawer = ref(null)
const visible = ref(true)
let lastScrollPosition = 0

function closeMenu () {
  drawer.value?.close()
}

function closeOnLink (event) {
  if (event.target.closest('a')) { closeMenu() }
}

function handleScroll () {
  const position = window.scrollY
  const delta = position - lastScrollPosition
  if (position < 200 || delta < -10) { visible.value = true }
  else if (delta > 10) { visible.value = false }
  lastScrollPosition = position
}

watch(() => route.path, closeMenu)
onMounted(() => window.addEventListener('scroll', handleScroll, { passive: true }))
onUnmounted(() => window.removeEventListener('scroll', handleScroll))
</script>

<style scoped>
.toolbar {
  position: fixed;
  z-index: 20;
  inset: 0 0 auto;
  display: flex;
  align-items: center;
  height: var(--toolbar-height);
  padding: 0 8px;
  background: var(--purple);
  color: white;
  text-align: left;
  box-shadow: 0 2px 4px #0004;
}

.toolbar button {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: none;
  color: inherit;
}

.toolbar button:hover, .toolbar button:focus-visible {
  background: #fff2;
}

.title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding-left: 8px;
  font-size: 20px;
  line-height: var(--toolbar-height);
}

@media (min-width: 600px) {
  .title {
    font-size: 24px;
  }
}

.drawer {
  inset: 0 auto 0 0;
  margin: 0;
  padding: 0;
  border: none;
  width: min(280px, 85vw);
  height: 100%;
  max-height: none;
  color: inherit;
  background: white;
  text-align: left;
  transform: translateX(-100%);
  transition:
    transform 240ms ease-in-out,
    display 240ms allow-discrete,
    overlay 240ms allow-discrete;
}

.drawer[open] {
  transform: translateX(0);
}

.drawer::backdrop {
  background: #0006;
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

@media (prefers-reduced-motion: reduce) {
  .drawer, .drawer::backdrop {
    transition: none;
  }
}

.navigation {
  padding: 8px 0;
}
</style>
