import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Crash from '~/components/Crash.vue'
import DraggableImg from '~/components/DraggableImg.vue'
import Question from '~/components/Question.vue'
import QuestionPagination from '~/components/QuestionPagination.vue'
import { usePracticeOptions } from '~/composables/usePracticeOptions'
import { usePracticeProgress } from '~/composables/usePracticeProgress'

const globalConfig = {
  components: { Crash, DraggableImg },
  stubs: {
    NuxtLink: {
      props: ['to'],
      template: '<a :href="to"><slot /></a>'
    },
    AppIcon: {
      props: ['name'],
      template: '<span class="icon-stub" :data-icon="name" />'
    }
  }
}

describe('QuestionPagination', () => {
  it('renders nothing when totalPages is 1 or less', () => {
    const wrapper = mount(QuestionPagination, {
      props: { current: 1, totalPages: 1, linkToPage: (p: number) => `/page/${p}` },
      global: globalConfig
    })
    expect(wrapper.find('nav').exists()).toBe(false)
  })

  it('disables previous arrow on first page and renders caption', () => {
    const wrapper = mount(QuestionPagination, {
      props: { current: 1, totalPages: 5, linkToPage: (p: number) => `/page/${p}` },
      global: globalConfig
    })
    expect(wrapper.find('button[aria-label="上一页"]').attributes('disabled')).toBeDefined()
    expect(wrapper.find('a[aria-label="下一页"]').attributes('href')).toBe('/page/2')
    expect(wrapper.find('[aria-current="page"]').text()).toBe('1')
    expect(wrapper.find('.page-caption').text()).toBe('第 1 / 5 页')
  })

  it('renders jump links when totalPages is large', () => {
    const wrapper = mount(QuestionPagination, {
      props: { current: 6, totalPages: 12, linkToPage: (p: number) => `/page/${p}` },
      global: globalConfig
    })
    expect(wrapper.find('a[aria-label="跳到第 1 页"]').exists()).toBe(true)
    expect(wrapper.find('a[aria-label="跳到第 11 页"]').exists()).toBe(true)
    expect(wrapper.find('[aria-current="page"]').text()).toBe('6')
  })
})

describe('Question', () => {
  const sampleQuestion = {
    id: 'q-101',
    diff: 'Averge',
    stem: { src: '/stem.webp', width: 200, height: 40 },
    options: [
      { src: '/a.webp', width: 80, height: 30, correct: false },
      { src: '/b.webp', width: 80, height: 30, correct: true },
      { src: '/c.webp', width: 80, height: 30, correct: false },
      { src: '/d.webp', width: 80, height: 30, correct: false }
    ],
    explanation: { src: '/exp.webp', width: 200, height: 80 }
  }

  it('renders metadata, handles option selection, reset, and bookmarks', async () => {
    const { options, initialize: initOptions } = usePracticeOptions()
    const { initialize: initProgress, isBookmarked } = usePracticeProgress()
    initOptions()
    initProgress()
    options.value.autoExpandOnWrong = true

    const wrapper = mount(Question, {
      props: {
        question: sampleQuestion,
        no: 3,
        subject: '高等数学',
        sectionId: 'sec-1',
        sectionTitle: '1.1 函数(54题)',
        page: 1
      },
      global: globalConfig
    })

    expect(wrapper.text()).toContain('#3')
    expect(wrapper.text()).toContain('中等')

    const optionButtons = wrapper.findAll('.drag-img.is-interactive')
    expect(optionButtons).toHaveLength(4)

    await optionButtons[0]!.trigger('click')
    expect(optionButtons[0]!.classes()).toContain('state-wrong')
    expect(wrapper.find('.explanation-block').exists()).toBe(true)
    expect(wrapper.emitted('status-change')?.[0]?.[0]).toEqual({
      id: 'q-101',
      attempted: true,
      correct: false
    })

    await optionButtons[1]!.trigger('click')
    expect(optionButtons[1]!.classes()).toContain('state-correct')
    expect(wrapper.emitted('status-change')?.[1]?.[0]).toEqual({
      id: 'q-101',
      attempted: true,
      correct: true
    })

    await wrapper.find('.text-tool').trigger('click')
    expect(wrapper.emitted('status-change')?.[2]?.[0]).toEqual({
      id: 'q-101',
      attempted: false,
      correct: false
    })

    await wrapper.find('.bookmark-btn').trigger('click')
    expect(isBookmarked('q-101')).toBe(true)
    await wrapper.find('.bookmark-btn').trigger('click')
    expect(isBookmarked('q-101')).toBe(false)
  })
})
