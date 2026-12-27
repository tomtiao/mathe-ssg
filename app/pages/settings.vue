<template>
  <div>
    <Bar title="设置 - 扶朕起来朕还能学" back-to="/" />
    <main class="app-container shadow">
      <form class="settings-container" @submit.prevent>
        <label class="setting-row">
          <span class="setting-label">默认显示答案</span>
          <span class="setting-switch">
            <input v-model="options.showAnswer" type="checkbox" role="switch" @change="save" />
            <span class="switch-appearance" aria-hidden="true" />
          </span>
        </label>

        <label class="setting-row">
          <span class="setting-label">默认标记答案</span>
          <span class="setting-switch">
            <input v-model="options.markAnswer" type="checkbox" role="switch" @change="save" />
            <span class="switch-appearance" aria-hidden="true" />
          </span>
        </label>

        <label class="setting-row">
          <span class="setting-label">答错自动展开解析</span>
          <span class="setting-switch">
            <input
              v-model="options.autoExpandOnWrong"
              type="checkbox"
              role="switch"
              @change="save"
            />
            <span class="switch-appearance" aria-hidden="true" />
          </span>
        </label>

        <div class="setting-row">
          <span class="setting-label">外观主题</span>
          <div class="theme-group" role="radiogroup" aria-label="外观主题">
            <button
              v-for="item in THEME_OPTIONS"
              :key="item.value"
              type="button"
              role="radio"
              :aria-checked="options.theme === item.value"
              class="theme-option"
              :class="{ active: options.theme === item.value }"
              @click="setTheme(item.value)"
            >
              {{ item.label }}
            </button>
          </div>
        </div>

        <label class="setting-row scale-row">
          <span class="setting-label">图片大小缩放：{{ options.imgScale.toFixed(1) }}x</span>
          <span class="slider-field" :style="{ '--slider-ratio': (options.imgScale - 0.5) / 1.5 }">
            <input
              :value="options.imgScale"
              class="setting-slider"
              type="range"
              min="0.5"
              max="2"
              step="0.1"
              @input="onScaleInput"
            />
          </span>
        </label>

        <div class="preview-line" aria-label="公式缩放预览">
          <span class="formula-sample" :style="{ zoom: options.imgScale }">
            lim<sub>x→0</sub> (sin x) / x = 1,&nbsp;&nbsp;∫<sub>0</sub><sup>1</sup> x<sup>2</sup> dx
            = 1/3
          </span>
        </div>

        <hr />

        <p v-if="ready" class="data-note">
          本地已记录 {{ historyCount }} 个小节进度，收藏 {{ bookmarks.length }} 道题目。
        </p>

        <div class="actions">
          <button
            type="button"
            class="action-btn"
            :class="{ confirming: confirmAction === 'history' }"
            :disabled="!ready || historyCount === 0"
            @click="handleHistoryClear"
          >
            {{ confirmAction === 'history' ? '再次点击确认清除进度' : '清除刷题进度' }}
          </button>

          <button
            type="button"
            class="action-btn reset-button"
            :class="{ confirming: confirmAction === 'settings' }"
            @click="handleResetSettings"
          >
            {{ confirmAction === 'settings' ? '再次点击确认重置' : '重置所有设置' }}
          </button>
        </div>

        <p v-if="notice" class="notice-text" role="status">{{ notice }}</p>
      </form>
    </main>
  </div>
</template>

<script setup lang="ts">
import type { PracticeTheme } from '#shared/types'

useHead({ title: '设置 - 扶朕起来朕还能学' })

const THEME_OPTIONS: ReadonlyArray<{ value: PracticeTheme; label: string }> = [
  { value: 'system', label: '跟随系统' },
  { value: 'light', label: '浅色' },
  { value: 'dark', label: '深色' }
]

const { options, save, setImgScale, setTheme, reset } = usePracticeOptions()
const { ready, sectionHistory, bookmarks, clearProgress } = usePracticeProgress()

const historyCount = computed(() => Object.keys(sectionHistory.value).length)
const confirmAction = ref<'' | 'history' | 'settings'>('')
const notice = ref('')
let actionTimer: ReturnType<typeof setTimeout> | undefined

function onScaleInput(event: Event) {
  const input = event.target as HTMLInputElement | null
  if (input) {
    setImgScale(input.value)
  }
}

function showNotice(text: string) {
  notice.value = text
  clearTimeout(actionTimer)
  actionTimer = setTimeout(() => {
    notice.value = ''
    confirmAction.value = ''
  }, 3500)
}

function armConfirm(key: 'history' | 'settings') {
  confirmAction.value = key
  clearTimeout(actionTimer)
  actionTimer = setTimeout(() => {
    confirmAction.value = ''
  }, 4000)
}

function handleHistoryClear() {
  if (confirmAction.value !== 'history') {
    armConfirm('history')
    return
  }
  clearProgress()
  confirmAction.value = ''
  showNotice('已清除刷题进度。')
}

function handleResetSettings() {
  if (confirmAction.value !== 'settings') {
    armConfirm('settings')
    return
  }
  reset()
  confirmAction.value = ''
  showNotice('已恢复默认设置。')
}

onBeforeUnmount(() => clearTimeout(actionTimer))
</script>

<style scoped>
.settings-container {
  --control-color: var(--blue);
  --control-track: var(--border);
  padding: 1.25rem 2.5rem 1.75rem;
  font-size: 14px;
  text-align: left;
}

.setting-row {
  display: flex;
  align-items: center;
  min-height: 48px;
  gap: 1rem;
  padding: 0.45rem 0;
  color: var(--text);
}

.setting-label {
  flex: 0 0 auto;
  min-width: 140px;
  color: var(--text-muted);
}

.setting-switch {
  position: relative;
  flex: 0 0 38px;
  height: 24px;
}

.setting-switch input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}

.switch-appearance {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.switch-appearance::before,
.switch-appearance::after {
  content: '';
  position: absolute;
}

.switch-appearance::before {
  inset: 5px 0 5px 2px;
  border-radius: 30px;
  background: var(--control-track);
  transition:
    background-color 180ms ease,
    opacity 180ms ease;
}

.switch-appearance::after {
  top: 2px;
  left: 0;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #fafafa;
  box-shadow:
    0 2px 1px -1px #0003,
    0 1px 1px #00000024,
    0 1px 3px #0000001f;
  transition:
    transform 180ms ease,
    background-color 180ms ease;
}

.setting-switch input:checked + .switch-appearance::before {
  background: var(--control-color);
  opacity: 0.5;
}

.setting-switch input:checked + .switch-appearance::after {
  transform: translateX(18px);
  background: var(--control-color);
}

.setting-switch input:focus-visible + .switch-appearance {
  outline: 2px solid var(--control-color);
  outline-offset: 3px;
  border-radius: 12px;
}

.theme-group {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 0.25rem 0.9rem;
}

.theme-option {
  padding: 0.25rem 0;
  border: 0;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: var(--text-muted);
}

.theme-option:hover {
  color: var(--purple-dark);
}

.theme-option.active {
  color: var(--purple-dark);
  border-bottom-color: var(--purple);
  font-weight: 600;
}

.slider-field {
  --slider-position: calc(6px + (100% - 12px) * var(--slider-ratio));
  position: relative;
  flex: 1;
  min-width: 120px;
  height: 24px;
}

.setting-slider {
  appearance: none;
  display: block;
  width: 100%;
  height: 100%;
  margin: 0;
  background: transparent;
  cursor: pointer;
}

.setting-slider::-webkit-slider-runnable-track {
  height: 2px;
  background: linear-gradient(
    to right,
    var(--control-color) var(--slider-position),
    var(--control-track) var(--slider-position)
  );
}

.setting-slider::-moz-range-track {
  height: 2px;
  background: var(--control-track);
}

.setting-slider::-moz-range-progress {
  height: 2px;
  background: var(--control-color);
}

.setting-slider::-webkit-slider-thumb {
  appearance: none;
  width: 14px;
  height: 14px;
  margin-top: -6px;
  border: 0;
  border-radius: 50%;
  background: var(--control-color);
}

.setting-slider::-moz-range-thumb {
  width: 14px;
  height: 14px;
  border: 0;
  border-radius: 50%;
  background: var(--control-color);
}

.preview-line {
  margin: 0.25rem 0 0.75rem;
  padding: 0.65rem 0.5rem;
  overflow-x: auto;
  scrollbar-width: none;
  text-align: center;
  background: var(--surface-muted);
}

.formula-sample {
  font-family: 'Cambria Math', 'Times New Roman', Georgia, serif;
  font-size: 18px;
  color: var(--text);
  white-space: nowrap;
}

.data-note {
  margin: 0.5rem 0 0.75rem;
  font-size: 13px;
  color: var(--text-muted);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
}

.action-btn {
  min-height: 36px;
  padding: 0 12px;
  border: 0;
  border-radius: 2px;
  background: transparent;
  color: var(--text-muted);
}

.reset-button {
  color: var(--accent);
}

.action-btn:hover:not(:disabled),
.action-btn.confirming {
  background: var(--danger-bg);
  color: var(--danger);
}

.action-btn:disabled {
  opacity: 0.4;
  cursor: default;
}

.notice-text {
  margin: 0.5rem 0 0;
  font-size: 13px;
  color: var(--success);
}

@media (max-width: 600px) {
  .settings-container {
    padding: 1rem;
  }

  .scale-row {
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  .scale-row .slider-field {
    flex-basis: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .switch-appearance::before,
  .switch-appearance::after {
    transition: none;
  }
}
</style>
