<template>
  <div
    class="drag-img"
    :style="{cursor: pointer ? 'pointer' : 'unset'}"
    @click.capture="ignoreDragClick"
    @click="setColor"
  >
    <div
      class="image-scroll"
      :style="{zoom: imgScale}"
      @pointerdown="startDrag"
      @pointermove="moveDrag"
      @pointerup="endDrag"
      @pointercancel="endDrag"
      @pointerleave="endDrag"
      @lostpointercapture="endDrag"
    >
      <div class="image-wrapper" :class="color">
        <img :src="src" draggable="false">
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'DraggableImg',
  props: ['src', 'isAnswer', 'pointer', 'imgScale', 'green'],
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
      if (event.pointerType === 'mouse' && event.button === 0 && element.scrollWidth > element.clientWidth) {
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
      event.currentTarget.scrollLeft = start.scrollLeft - distance / (this.imgScale || 1)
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
  width: initial;
  height: initial;
  mix-blend-mode: multiply;
  margin: 0 auto;
  user-select: none;
}

.image-scroll {
  overflow-x: auto;
  scrollbar-width: none;
}

.image-scroll::-webkit-scrollbar {
  display: none;
}
</style>
