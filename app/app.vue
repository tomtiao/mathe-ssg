<template>
  <div id="app">
    <NuxtLoadingIndicator color="#ef9500" />
    <NuxtPage />
    <footer class="footer">
      扶朕起来朕还能学 ©2016-2019
      <br>Designed by
      <a href="https://github.com/eleflea">Eleflea</a>
      , made with
      <span class="material-icons heart" aria-hidden="true">favorite</span>
    </footer>
  </div>
</template>

<script setup>
import fallbackTrees from '../trees.json'

const config = useRuntimeConfig()
await useAsyncData('question-catalog', () => config.public.hasQuestionBank
  ? $fetch('/question-data/catalog.json')
  : Promise.resolve({ trees: fallbackTrees, update: 0 }))

const { initialize } = usePracticeOptions()
onMounted(initialize)
</script>
