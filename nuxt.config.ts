import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const bank = process.env.MATHE_QUESTION_BANK_DIR
const routes = bank ? (JSON.parse(readFileSync(join(bank, 'routes.json'), 'utf8')) as string[]) : []

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  modules: ['@nuxt/eslint'],
  devtools: { enabled: false },
  features: { inlineStyles: true },
  experimental: { appManifest: false, viewTransition: true },
  css: ['~/assets/main.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'zh-CN' },
      title: '扶朕起来朕还能学',
      meta: [
        { name: 'format-detection', content: 'telephone=no' },
        {
          name: 'description',
          content: '东北大学数学机试题库静态练习站，包含高等数学、概率统计、线性代数与复变函数。'
        },
        { name: 'theme-color', content: '#8e24aa', media: '(prefers-color-scheme: light)' },
        { name: 'theme-color', content: '#1c1b22', media: '(prefers-color-scheme: dark)' }
      ],
      script: [
        {
          innerHTML:
            "(function(){try{var s=JSON.parse(localStorage.getItem('options')||'{}');var t=s.theme==='dark'||s.theme==='light'?s.theme:(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=t;}catch(e){}})();"
        }
      ],
      link: [
        { rel: 'icon', href: '/favicon.ico' },
        { rel: 'apple-touch-icon', href: '/icons/icon-192.png' },
        { rel: 'manifest', href: '/manifest.webmanifest' }
      ]
    }
  },
  runtimeConfig: {
    public: {
      hasQuestionBank: Boolean(bank)
    }
  },
  nitro: {
    serverAssets: bank ? [{ dir: join(bank, 'data'), baseName: 'question-bank' }] : [],
    publicAssets:
      bank && process.env.NODE_ENV === 'development'
        ? [{ dir: join(bank, 'question-images'), baseURL: '/question-images' }]
        : [],
    prerender: {
      autoSubfolderIndex: false,
      crawlLinks: false,
      concurrency: 12,
      failOnError: true,
      routes: ['/', '/about', '/settings', '/favorites', ...routes]
    }
  }
})
