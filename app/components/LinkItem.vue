<template>
  <NuxtLink :to="to" class="link-item">
    <span v-if="icon" class="material-icons" aria-hidden="true">{{ icon }}</span>
    <span>{{ title }}</span>
  </NuxtLink>
</template>

<script setup>
defineProps({
  to: { type: String, required: true },
  icon: { type: String, default: '' },
  title: { type: String, required: true }
})
</script>

<style scoped>
.link-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  min-height: 44px;
  padding: 0.6rem 1rem;
  text-decoration: none;
  color: inherit;
}

.link-item:hover, .link-item:focus-visible, .link-item[aria-current="page"] {
  background: #f3e8f6;
  color: #6a1b9a;
}
</style>
