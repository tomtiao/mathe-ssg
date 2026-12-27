<template>
  <NuxtLink
    :to="to"
    class="link-item"
    :class="{ 'is-active': active, 'is-muted': muted }"
    :aria-current="active ? 'page' : undefined"
  >
    <AppIcon v-if="icon" :name="icon" class="link-icon" />
    <span class="link-title">{{ title }}</span>
    <span v-if="badge" class="link-count" :class="{ 'count-accent': badgeAccent }">{{
      badge
    }}</span>
  </NuxtLink>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    to: string
    icon?: string
    title: string
    active?: boolean
    muted?: boolean
    badge?: string
    badgeAccent?: boolean
  }>(),
  {
    icon: '',
    active: false,
    muted: false,
    badge: '',
    badgeAccent: false
  }
)
</script>

<style scoped>
.link-item {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  min-height: 44px;
  padding: 0.55rem 1rem;
  text-decoration: none;
  color: var(--text);
  transition:
    background-color 140ms ease,
    color 140ms ease;
}

.link-item:hover,
.link-item:focus-visible {
  background: var(--purple-soft);
  color: var(--purple-dark);
  text-decoration: none;
}

.link-item.is-active,
.link-item[aria-current='page'] {
  background: var(--purple-soft);
  color: var(--purple-dark);
  font-weight: 500;
}

.link-item.is-muted {
  color: var(--text-muted);
}

.link-icon {
  font-size: 20px;
}

.link-title {
  flex: 1;
  min-width: 0;
  text-align: left;
  line-height: 1.35;
}

.link-count {
  flex-shrink: 0;
  font-size: 0.8rem;
  color: var(--text-muted);
}

.link-count.count-accent {
  color: var(--purple-dark);
  font-weight: 600;
}
</style>
