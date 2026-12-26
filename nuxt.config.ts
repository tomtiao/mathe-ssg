import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const bank = process.env.MATHE_QUESTION_BANK_DIR
const routes = bank ? JSON.parse(readFileSync(join(bank, 'routes.json'), 'utf8')) as string[] : []

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  css: ['~/assets/main.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'zh-CN' },
      title: '扶朕起来朕还能学',
      meta: [{ name: 'format-detection', content: 'telephone=no' }],
      link: [
        { rel: 'icon', href: '/favicon.ico' },
        { rel: 'stylesheet', href: '/material-icons/material-icons.css' },
        { rel: 'manifest', href: '/manifest.webmanifest' }
      ]
    }
  },
  runtimeConfig: {
    public: {
      hasQuestionBank: Boolean(bank),
      starApi: 'https://api.neumathe.xyz:8181/api/star'
    }
  },
  nitro: {
    serverAssets: bank ? [{ dir: join(bank, 'data'), baseName: 'question-bank' }] : [],
    publicAssets: bank && process.env.NODE_ENV === 'development'
      ? [{ dir: join(bank, 'question-images'), baseURL: '/question-images' }]
      : [],
    prerender: {
      autoSubfolderIndex: false,
      crawlLinks: false,
      concurrency: 12,
      failOnError: true,
      routes: ['/', '/about', '/settings', ...routes]
    }
  }
})
