<template>
  <div class="accordion-section" :class="{ expanded }">
    <button
      type="button"
      class="accordion-toggle"
      :aria-expanded="expanded"
      :aria-controls="panelId"
      @click="$emit('toggle')"
    >
      <span>{{ title }}</span>
      <span class="material-icons accordion-arrow" aria-hidden="true">keyboard_arrow_down</span>
    </button>
    <div :id="panelId" class="accordion-panel" :inert="!expanded">
      <div class="accordion-content">
        <slot />
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: { type: String, required: true },
  expanded: Boolean
})
defineEmits(['toggle'])

const panelId = useId()
</script>

<style scoped>
.accordion-section {
  --accordion-motion: 450ms cubic-bezier(0.23, 1, 0.32, 1);
}

.accordion-toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  width: 100%;
  padding: 0.85rem 1rem;
  border: 0;
  background: transparent;
  color: inherit;
  text-align: left;
}

.accordion-arrow {
  flex-shrink: 0;
  transition: transform var(--accordion-motion);
}

.expanded .accordion-arrow {
  transform: rotate(180deg);
}

.accordion-panel {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows var(--accordion-motion);
}

.expanded .accordion-panel {
  grid-template-rows: 1fr;
}

.accordion-content {
  min-height: 0;
  overflow: hidden;
}

@media (prefers-reduced-motion: reduce) {
  .accordion-arrow, .accordion-panel {
    transition: none;
  }
}
</style>
