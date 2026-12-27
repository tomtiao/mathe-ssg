import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  onUnmounted,
  reactive,
  ref,
  useId,
  watch,
  type Ref
} from 'vue'
import { beforeEach } from 'vitest'
import { usePracticeOptions } from '~/composables/usePracticeOptions'
import { usePracticeProgress } from '~/composables/usePracticeProgress'

const stateMap = new Map<string, Ref<unknown>>()

function useState<T>(key: string, init?: () => T): Ref<T> {
  if (!stateMap.has(key)) {
    stateMap.set(key, ref(typeof init === 'function' ? init() : undefined) as Ref<unknown>)
  }
  return stateMap.get(key) as Ref<T>
}

Object.assign(globalThis, {
  ref,
  computed,
  reactive,
  watch,
  nextTick,
  onMounted,
  onUnmounted,
  onBeforeUnmount,
  useId,
  useState,
  usePracticeOptions,
  usePracticeProgress
})

beforeEach(() => {
  stateMap.clear()
  localStorage.clear()
  sessionStorage.clear()
  delete document.documentElement.dataset.theme
})
