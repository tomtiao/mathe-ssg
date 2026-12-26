<template>
  <div>
    <Bar title="设置 - 扶朕起来朕还能学" />
    <main class="app-container shadow">
      <form class="settings-container" @submit.prevent>
        <label>
          默认显示答案
          <input v-model="options.showAnswer" type="checkbox" @change="save">
        </label>
        <label>
          默认标记答案
          <input v-model="options.markAnswer" type="checkbox" @change="save">
        </label>
        <label>
          图片大小缩放：{{ options.imgScale }}x
          <input v-model.number="options.imgScale" type="range" min="0.5" max="2" step="0.1" @change="save">
        </label>
        <hr>
        <button type="button" @click="reset">重置所有设置</button>
      </form>
    </main>
  </div>
</template>

<script setup>
useHead({ title: '设置 - 扶朕起来朕还能学' })

const { options, save, reset } = usePracticeOptions()
</script>

<style scoped>
.settings-container {
  padding: 1rem clamp(1rem, 5vw, 3rem);
  text-align: left;
}

label {
  display: flex;
  align-items: center;
  gap: 1rem;
  justify-content: space-between;
  min-height: 48px;
}

input {
  accent-color: var(--purple);
}

button {
  margin-top: 0.5rem;
  padding: 0.5rem 0.8rem;
  color: #6a1b9a;
  background: white;
  border: 1px solid #ded9e1;
  border-radius: 4px;
}
</style>
