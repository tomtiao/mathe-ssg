<template>
  <div class="accordion-section" :class="{ expanded }">
    <button
      type="button"
      class="accordion-toggle"
      :aria-expanded="expanded"
      :aria-controls="panelId"
      @click="$emit('toggle')"
    >
      <span class="accordion-title">{{ title }}</span>
      <span v-if="badge" class="accordion-count">{{ badge }}</span>
      <AppIcon name="keyboard_arrow_down" class="accordion-arrow" />
    </button>
    <div :id="panelId" class="accordion-panel" :inert="!expanded">
      <div class="accordion-content">
        <slot />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    badge?: string
    expanded?: boolean
  }>(),
  {
    badge: '',
    expanded: false
  }
)

defineEmits<{
  toggle: []
}>()

const panelId = useId()
</script>

<style scoped>
.accordion-section {
  --accordion-motion: 320ms cubic-bezier(0.22, 1, 0.36, 1);
  border-bottom: 1px solid var(--border);
}

.accordion-section:last-child {
  border-bottom: 0;
}

.accordion-toggle {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  min-height: 48px;
  padding: 0.8rem 1rem;
  border: 0;
  background: transparent;
  color: var(--text);
  text-align: left;
  transition: background-color 140ms ease;
}

.accordion-toggle:hover,
.accordion-toggle:focus-visible {
  background: var(--surface-hover);
}

.expanded .accordion-toggle {
  color: var(--purple-dark);
}

.accordion-title {
  flex: 1;
  min-width: 0;
  line-height: 1.4;
}

.accordion-count {
  flex-shrink: 0;
  font-size: 0.82rem;
  color: var(--text-muted);
}

.accordion-arrow {
  flex-shrink: 0;
  color: var(--text-muted);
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
  .accordion-arrow,
  .accordion-panel {
    transition: none;
  }
}
</style>
