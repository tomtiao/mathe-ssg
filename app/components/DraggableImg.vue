<template>
  <div
    class="drag-img"
    :class="rootClasses"
    :role="interactive ? 'button' : undefined"
    :tabindex="interactive ? 0 : undefined"
    :aria-pressed="interactive ? selected : undefined"
    :aria-label="interactive ? alt : undefined"
    @click.capture="ignoreDragClick"
    @click="handleActivate"
    @keydown.enter.prevent="handleActivate"
    @keydown.space.prevent="handleActivate"
  >
    <div v-if="optionLabel" class="option-rail" aria-hidden="true">
      <span class="option-label">
        <AppIcon v-if="state === 'correct'" name="check" class="state-icon" />
        <AppIcon v-else-if="state === 'wrong'" name="close" class="state-icon" />
        <template v-else>{{ optionLabel }}</template>
      </span>
    </div>

    <div class="scroll-viewport">
      <div
        ref="scrollEl"
        class="image-scroll"
        :class="{ 'is-scrollable': isScrollable, 'is-dragging': isDragging }"
        @pointerdown="startDrag"
        @pointermove="moveDrag"
        @pointerup="endDrag"
        @pointercancel="endDrag"
        @pointerleave="endDrag"
        @lostpointercapture="endDrag"
        @scroll.passive="handleScroll"
      >
        <div class="image-wrapper" :style="{ zoom: imgScale }">
          <img
            v-if="src"
            :src="src"
            :alt="alt"
            :width="width"
            :height="height"
            :loading="loading"
            :fetchpriority="fetchpriority"
            :decoding="fetchpriority === 'high' ? 'sync' : 'async'"
            draggable="false"
            @load="updateOverflow"
          />
          <span v-else class="missing-image">{{ alt }}图片缺失</span>
        </div>
      </div>

      <span v-if="canScrollLeft" class="edge-fade edge-left" aria-hidden="true" />
      <span v-if="canScrollRight" class="edge-fade edge-right" aria-hidden="true" />
    </div>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    src?: string | null
    alt: string
    width?: number
    height?: number
    loading?: 'lazy' | 'eager'
    fetchpriority?: 'high' | 'low' | 'auto'
    interactive?: boolean
    selected?: boolean
    state?: 'idle' | 'correct' | 'wrong'
    optionLabel?: string
    imgScale?: number
    marked?: boolean
  }>(),
  {
    src: null,
    loading: 'lazy',
    interactive: false,
    selected: false,
    state: 'idle',
    optionLabel: '',
    imgScale: 1,
    marked: false
  }
)

const emit = defineEmits<{
  select: []
}>()

interface DragStart {
  id: number
  x: number
  scrollLeft: number
}

const scrollEl = ref<HTMLDivElement | null>(null)
const canScrollLeft = ref(false)
const canScrollRight = ref(false)
const isDragging = ref(false)

let dragStart: DragStart | null = null
let dragged = false
let resizeObserver: ResizeObserver | null = null

const isScrollable = computed(() => canScrollLeft.value || canScrollRight.value)

const rootClasses = computed(() => ({
  'is-interactive': props.interactive,
  'state-correct': props.state === 'correct' || (props.marked && props.state === 'idle'),
  'state-wrong': props.state === 'wrong'
}))

function updateOverflow() {
  const el = scrollEl.value
  if (!el) {
    return
  }
  const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth)
  canScrollLeft.value = el.scrollLeft > 2
  canScrollRight.value = maxScroll - el.scrollLeft > 2
}

function handleScroll() {
  updateOverflow()
}

function startDrag(event: PointerEvent) {
  dragged = false
  const el = event.currentTarget as HTMLDivElement | null
  if (
    el &&
    event.pointerType !== 'touch' &&
    event.isPrimary &&
    event.button === 0 &&
    el.scrollWidth > el.clientWidth + 2
  ) {
    dragStart = { id: event.pointerId, x: event.clientX, scrollLeft: el.scrollLeft }
  }
}

function moveDrag(event: PointerEvent) {
  if (!dragStart || event.pointerId !== dragStart.id) {
    return
  }
  const el = event.currentTarget as HTMLDivElement | null
  if (!el) {
    return
  }
  const distance = event.clientX - dragStart.x
  if (!dragged) {
    if (Math.abs(distance) < 4) {
      return
    }
    dragged = true
    isDragging.value = true
    el.setPointerCapture(dragStart.id)
  }
  el.scrollLeft = dragStart.scrollLeft - distance
}

function endDrag(event: PointerEvent) {
  if (dragStart?.id === event.pointerId) {
    dragStart = null
    isDragging.value = false
  }
}

function ignoreDragClick(event: MouseEvent) {
  if (dragged && event.detail > 0) {
    event.preventDefault()
    event.stopImmediatePropagation()
    dragged = false
  }
}

function handleActivate() {
  if (!props.interactive) {
    return
  }
  emit('select')
}

watch(
  () => props.imgScale,
  () => {
    nextTick(updateOverflow)
  }
)

watch(
  () => props.src,
  () => {
    nextTick(updateOverflow)
  }
)

onMounted(() => {
  updateOverflow()
  if (typeof ResizeObserver !== 'undefined' && scrollEl.value) {
    resizeObserver = new ResizeObserver(updateOverflow)
    resizeObserver.observe(scrollEl.value)
  }
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  resizeObserver = null
})
</script>

<style scoped>
.drag-img {
  position: relative;
  display: flex;
  align-items: stretch;
  border-left: 3px solid transparent;
  transition:
    background-color 150ms ease,
    border-color 150ms ease;
}

.drag-img.is-interactive {
  cursor: pointer;
}

.drag-img.is-interactive:hover {
  background: var(--surface-hover);
}

.drag-img.is-interactive:focus-visible {
  outline: 2px solid var(--purple-dark);
  outline-offset: -2px;
  z-index: 1;
}

.drag-img.state-correct {
  background: var(--success-bg);
  border-left-color: var(--success-border);
}

.drag-img.state-correct:hover {
  background: var(--success-bg);
}

.drag-img.state-wrong {
  background: var(--danger-bg);
  border-left-color: var(--danger-border);
}

.drag-img.state-wrong:hover {
  background: var(--danger-bg);
}

.option-rail {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  flex-shrink: 0;
  color: var(--text-muted);
}

.option-label {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
  line-height: 1;
}

.is-interactive:hover .option-label {
  color: var(--purple-dark);
}

.state-correct .option-label {
  color: var(--success);
}

.state-wrong .option-label {
  color: var(--danger);
}

.state-icon {
  font-size: 18px;
}

.scroll-viewport {
  position: relative;
  flex: 1;
  min-width: 0;
}

.image-scroll {
  overflow-x: auto;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}

.image-scroll::-webkit-scrollbar {
  display: none;
}

.image-scroll.is-scrollable {
  cursor: grab;
}

.image-scroll.is-dragging {
  cursor: grabbing;
}

.is-interactive .image-scroll.is-scrollable:not(.is-dragging) {
  cursor: pointer;
}

.image-wrapper {
  display: flex;
  align-items: center;
  min-width: 100%;
  width: max-content;
  min-height: 54px;
  padding: 0.4rem 0.5rem;
}

.option-rail + .scroll-viewport .image-wrapper {
  padding-left: 0.15rem;
}

img {
  flex-shrink: 0;
  mix-blend-mode: multiply;
  margin: 0 auto;
  user-select: none;
  -webkit-user-drag: none;
}

[data-theme='dark'] img {
  filter: brightness(1.06) contrast(1.18) invert(1) hue-rotate(180deg);
  mix-blend-mode: screen;
}

.missing-image {
  margin: 0 auto;
  padding: 0.5rem;
  color: var(--text-muted);
  font-size: 0.88rem;
}

.edge-fade {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 24px;
  pointer-events: none;
}

.edge-left {
  left: 0;
  background: linear-gradient(to right, var(--surface-solid), transparent);
}

.edge-right {
  right: 0;
  background: linear-gradient(to left, var(--surface-solid), transparent);
}

.state-correct .edge-left {
  background: linear-gradient(to right, var(--success-bg), transparent);
}

.state-correct .edge-right {
  background: linear-gradient(to left, var(--success-bg), transparent);
}

.state-wrong .edge-left {
  background: linear-gradient(to right, var(--danger-bg), transparent);
}

.state-wrong .edge-right {
  background: linear-gradient(to left, var(--danger-bg), transparent);
}

@media (max-width: 600px) {
  .option-rail {
    width: 28px;
  }

  .image-wrapper {
    padding: 0.4rem 0.3rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .drag-img {
    transition: none;
  }
}
</style>
