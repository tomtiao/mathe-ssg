<template>
  <div id="app">
    <NuxtLoadingIndicator color="#ef9500" />
    <NuxtPage />
    <footer class="footer">
      扶朕起来朕还能学 ©2016-2019
      <br>Designed by
      <a href="https://github.com/eleflea">Eleflea</a>
      , made with
      <AppIcon name="favorite" class="heart" />
    </footer>
  </div>
</template>

<script setup>
const config = useRuntimeConfig()
await useAsyncData('question-catalog', async () => config.public.hasQuestionBank
  ? $fetch('/question-data/catalog.json')
  : { trees: (await import('../trees.json')).default, update: 0 })

const { initialize: initOptions } = usePracticeOptions()
const { initialize: initProgress } = usePracticeProgress()
onMounted(() => {
  initOptions()
  initProgress()
})
</script>
