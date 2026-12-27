<template>
  <div
    class="drag-img"
    :style="{cursor: pointer ? 'pointer' : 'unset'}"
    @click.capture="ignoreDragClick"
    @click="setColor"
  >
    <div
      class="image-scroll"
      @pointerdown="startDrag"
      @pointermove="moveDrag"
      @pointerup="endDrag"
      @pointercancel="endDrag"
      @pointerleave="endDrag"
      @lostpointercapture="endDrag"
    >
      <div class="image-wrapper" :class="color" :style="{ zoom: imgScale }">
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
        >
        <span v-else class="missing-image">{{ alt }}图片缺失</span>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'DraggableImg',
  props: {
    src: { type: String, default: null },
    alt: { type: String, required: true },
    width: { type: Number, default: undefined },
    height: { type: Number, default: undefined },
    loading: { type: String, default: 'lazy' },
    fetchpriority: { type: String, default: undefined },
    isAnswer: { type: Number, required: true },
    pointer: Boolean,
    imgScale: { type: Number, default: 1 },
    green: Boolean
  },
  data () {
    return {
      status: -1,
      dragStart: null,
      dragged: false
    }
  },
  computed: {
    color () {
      return {
        'green-active': this.status === 1,
        'red-active': this.status === 0,
        green: this.green
      }
    }
  },
  methods: {
    startDrag (event) {
      this.dragged = false
      const element = event.currentTarget
      if (event.pointerType !== 'touch' && event.isPrimary && event.button === 0 &&
          element.scrollWidth > element.clientWidth) {
        this.dragStart = { id: event.pointerId, x: event.clientX, scrollLeft: element.scrollLeft }
      }
    },
    moveDrag (event) {
      const start = this.dragStart
      if (!start || event.pointerId !== start.id) { return }
      const distance = event.clientX - start.x
      if (!this.dragged) {
        if (Math.abs(distance) < 4) { return }
        this.dragged = true
        event.currentTarget.setPointerCapture(start.id)
      }
      event.currentTarget.scrollLeft = start.scrollLeft - distance
    },
    endDrag (event) {
      if (this.dragStart?.id === event.pointerId) {
        this.dragStart = null
      }
    },
    ignoreDragClick (event) {
      if (this.dragged && event.detail > 0) {
        event.preventDefault()
        event.stopImmediatePropagation()
        this.dragged = false
      }
    },
    setColor () {
      if (this.isAnswer === -1) {
        return
      }
      this.status = this.isAnswer
      setTimeout(() => (this.status = -1), 500)
    }
  }
}
</script>

<style scoped>
@keyframes jump-green {
  0% {
    background: lightgreen;
  }
  100% {
    background: unset;
  }
}

@keyframes jump-red {
  0% {
    background: lightcoral;
  }
  100% {
    background: unset;
  }
}

.green-active {
  animation: jump-green 0.5s;
}

.red-active {
  animation: jump-red 0.5s;
}

.green {
  background: lightgreen;
}

.image-wrapper {
  display: flex;
  align-items: center;
  min-width: 100%;
  width: max-content;
  min-height: 56px;
}

img {
  flex-shrink: 0;
  mix-blend-mode: multiply;
  margin: 0 auto;
  user-select: none;
}

.missing-image {
  margin: 0 auto;
  padding: 0.5rem;
}

.image-scroll {
  overflow-x: auto;
  scrollbar-width: none;
}

.image-scroll::-webkit-scrollbar {
  display: none;
}
</style>
