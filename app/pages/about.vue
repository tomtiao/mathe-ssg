<template>
  <div class="about">
    <Bar title="关于 - 扶朕起来朕还能学" back-to="/" />
    <main class="app-container shadow">
      <div class="about-container">
        <h2>关于 扶朕起来朕还能学</h2>
        <hr>
        <p>
          扶朕起来朕还能学是一个浏览数学试题的网站。
          这里提供东北大学数学机试题库，包括高等数学、概率论与数理统计、线性代数以及复变函数。
          题目通过半自动更新以保持与官方一致。
        </p>
        <p>当前站点使用 Nuxt 和 Vue 生成静态页面，题库由 SQLite 导出。原版后端使用 Gin，由 Go 编写。</p>
        <p>
          本项目由
          <a href="https://github.com/eleflea">eleflea</a> 开发，使用的开源项目有：
        </p>
        <ul>
          <li>
            <a href="https://cn.vuejs.org/">Vue.js</a> - 前端框架
          </li>
          <li>
            <a href="https://github.com/gin-gonic/gin">Gin</a> - 后端框架
          </li>
        </ul>
        <p>
          Going Full Static, by
          <a href="https://github.com/tomtiao">tomtiao</a> using <a href="https://nuxt.com/">Nuxt</a>.
        </p>
        <p>
          背景图片：
          <a href="https://www.pixiv.net/member_illust.php?mode=medium&illust_id=66394619">
            <i>Twinkle Bell</i>
          </a>，作者
          <a href="https://www.pixiv.net/member.php?id=15956">@千歳坂すず</a>。
        </p>
      </div>
    </main>
  </div>
</template>

<script setup>
useHead({ title: '关于 - 扶朕起来朕还能学' })
</script>

<style scoped>
.about-container {
  padding: 0.5rem 2.5rem 1.25rem;
  text-align: left;
  font-size: 1.05rem;
  line-height: 1.65;
}

@media (max-width: 600px) {
  .about-container {
    padding: 0.35rem 0.9rem 1rem;
    font-size: 1rem;
  }
}
</style>
