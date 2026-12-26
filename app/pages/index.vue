<template>
  <div class="home">
    <Bar title="主页 - 扶朕起来朕还能学" />
    <main class="app-container shadow">
      <div class="home-container">
        <h1>扶朕起来朕还能学</h1>
        <hr>
        <p>
          欢迎使用！这里提供东北大学数学机试的题库。<template v-if="update">最后更新于 <time>{{ update }}</time>。</template>
          <br>如有任何BUG或建议，请反馈给我的邮箱：
          <a href="mailto:dmzitnzc@gmail.com">dmzitnzc@gmail.com</a>。
          <br>友情链接：
          <a href="https://neu.haizs.net/mathe/">NEU-Mathe</a>。
        </p>
        <hr>
        <p style="margin-bottom: 0.5rem">
          使用说明：
        </p>
        <ul style="margin-top: 0.5rem">
          <li>
            点击左上角的
            <span class="material-icons" aria-hidden="true">menu</span>选择题库
          </li>
          <li>可以通过左右拖拽查看过长的图片</li>
          <li>直接点击选项图片可以得知其是否正确</li>
          <li>点击题目下方的「查看解析」</li>
        </ul>
        <p>
          推荐使用
          <a href="https://www.google.com/chrome/">Chrome</a>访问本站。
        </p>
        <hr>
        <p>
          祝大家学有所成，来点个赞吧~
          <br>
        </p>
        <button type="button" class="star" aria-label="点赞" @click="postStar">
          <span class="material-icons" aria-hidden="true">star</span> {{ star }}
        </button>
      </div>
    </main>
  </div>
</template>

<script setup>
useHead({ title: '主页 - 扶朕起来朕还能学' })

const { data: catalog } = useNuxtData('question-catalog')
const endpoint = useRuntimeConfig().public.starApi
const star = ref(0)
const update = computed(() => catalog.value?.update
  ? new Date(catalog.value.update).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })
  : '')

async function loadStar (options) {
  try {
    const response = await $fetch(endpoint, options)
    if (response.code === 0) { star.value = response.data }
  } catch {
    // The external counter is independent of access to the question bank.
  }
}

function postStar () {
  return loadStar({
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: '_=' + Date.now()
  })
}

onMounted(() => loadStar())
</script>

<style scoped>
time {
  color: #ac5700;
}

.star {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  margin: 0.5rem auto;
  padding: 0.35rem 0.65rem;
  border: 0;
  border-radius: 4px;
  color: #6a1b9a;
  background: #f3e8f6;
}

.home-container {
  padding: 0 3rem 1rem 3rem;
  text-align: left;
  font-size: 1.2rem;
}
@media only screen and (max-width: 600px) {
  .home-container {
    padding: 0 0.5rem 0.5rem 0.5rem;
  }
}
</style>
