<template>
  <div>
    <Bar title="设置 - 扶朕起来朕还能学" />
    <main class="app-container shadow">
      <form class="settings-container" @submit.prevent>
        <label>
          <span class="setting-label">默认显示答案</span>
          <span class="setting-switch">
            <input v-model="options.showAnswer" type="checkbox" role="switch" @change="save">
            <span class="switch-appearance" aria-hidden="true" />
          </span>
        </label>
        <label>
          <span class="setting-label">默认标记答案</span>
          <span class="setting-switch">
            <input v-model="options.markAnswer" type="checkbox" role="switch" @change="save">
            <span class="switch-appearance" aria-hidden="true" />
          </span>
        </label>
        <label>
          <span class="setting-label">图片大小缩放：{{ options.imgScale }}x</span>
          <span class="slider-field" :style="{ '--slider-ratio': (options.imgScale - 0.5) / 1.5 }">
            <input
              v-model.number="options.imgScale"
              class="setting-slider"
              type="range"
              min="0.5"
              max="2"
              step="0.1"
              @change="save"
            >
            <span class="slider-value" aria-hidden="true">
              <span>{{ options.imgScale }}</span>
            </span>
          </span>
        </label>
        <hr>
        <button type="button" class="reset-button" @click="resetSettings">
          重置所有设置
          <span
            v-if="ripple"
            :key="ripple.id"
            class="reset-ripple"
            :style="ripple.style"
            aria-hidden="true"
            @animationend="ripple = null"
          />
        </button>
      </form>
    </main>
  </div>
</template>

<script setup>
useHead({ title: '设置 - 扶朕起来朕还能学' })

const { options, save, reset } = usePracticeOptions()
const ripple = ref(null)
let rippleId = 0

function resetSettings (event) {
  reset()
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return }

  const rect = event.currentTarget.getBoundingClientRect()
  const x = event.detail ? event.clientX - rect.left : rect.width / 2
  const y = event.detail ? event.clientY - rect.top : rect.height / 2
  const diameter = 2 * Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y))
  ripple.value = {
    id: ++rippleId,
    style: { left: `${x}px`, top: `${y}px`, width: `${diameter}px`, height: `${diameter}px` }
  }
}
</script>

<style scoped>
.settings-container {
  --control-blue: #2196f3;
  --control-track: #bdbdbd;
  padding: 1rem 3rem;
  font-size: 14px;
  text-align: left;
}

label {
  display: flex;
  min-height: 48px;
  margin-bottom: 16px;
  padding: 4px 0 12px;
  color: rgba(0, 0, 0, 0.54);
}

.setting-label {
  flex: 0 0 auto;
  min-width: 100px;
  padding-right: 16px;
  line-height: 32px;
}

.setting-switch {
  position: relative;
  flex: 0 0 38px;
  height: 24px;
  margin-top: 4px;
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

.switch-appearance::before, .switch-appearance::after {
  content: '';
  position: absolute;
}

.switch-appearance::before {
  inset: 5px 0 5px 2px;
  border-radius: 30px;
  background: var(--control-track);
  transition: background-color 200ms ease, opacity 200ms ease;
}

.switch-appearance::after {
  top: 2px;
  left: 0;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #fafafa;
  box-shadow: 0 2px 1px -1px #0003, 0 1px 1px #00000024, 0 1px 3px #0000001f;
  transition: transform 200ms ease, background-color 200ms ease;
}

.setting-switch input:checked + .switch-appearance::before {
  background: var(--control-blue);
  opacity: 0.5;
}

.setting-switch input:checked + .switch-appearance::after {
  transform: translateX(18px);
  background: var(--control-blue);
}

.setting-switch input:focus-visible + .switch-appearance {
  outline: 2px solid var(--control-blue);
  outline-offset: 3px;
  border-radius: 12px;
}

.slider-field {
  --slider-position: calc(6px + (100% - 12px) * var(--slider-ratio));
  position: relative;
  flex: 1;
  min-width: 0;
  height: 24px;
  margin: 4px 0 0;
}

.setting-slider {
  appearance: none;
  display: block;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  background: transparent;
  cursor: pointer;
}

.setting-slider::-webkit-slider-runnable-track {
  height: 2px;
  background: linear-gradient(to right, var(--control-blue) var(--slider-position), var(--control-track) var(--slider-position));
}

.setting-slider::-moz-range-track {
  height: 2px;
  background: var(--control-track);
}

.setting-slider::-moz-range-progress {
  height: 2px;
  background: var(--control-blue);
}

.setting-slider::-webkit-slider-thumb {
  appearance: none;
  width: 12px;
  height: 12px;
  margin-top: -5px;
  border: 0;
  border-radius: 50%;
  background: var(--control-blue);
}

.setting-slider::-moz-range-thumb {
  width: 12px;
  height: 12px;
  border: 0;
  border-radius: 50%;
  background: var(--control-blue);
}

.setting-slider:active::-webkit-slider-thumb,
.setting-slider:focus-visible::-webkit-slider-thumb {
  transform: scale(1.667);
}

.setting-slider:active::-moz-range-thumb,
.setting-slider:focus-visible::-moz-range-thumb {
  transform: scale(1.667);
}

.slider-value {
  position: absolute;
  top: -28px;
  left: var(--slider-position);
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: 50% 50% 50% 0;
  background: var(--control-blue);
  color: white;
  font-size: 10px;
  opacity: 0;
  transform: translateX(-50%) rotate(-45deg) scale(0.75);
  pointer-events: none;
  transition: opacity 150ms ease, transform 150ms ease;
}

.slider-value > span {
  transform: rotate(45deg);
}

.setting-slider:active + .slider-value,
.setting-slider:focus-visible + .slider-value {
  opacity: 1;
  transform: translateX(-50%) rotate(-45deg);
}

hr {
  height: 1px;
  margin: 0;
  border: 0;
  background: rgba(0, 0, 0, 0.12);
}

.reset-button {
  position: relative;
  overflow: hidden;
  min-height: 36px;
  margin-top: 16px;
  padding: 0 16px;
  border: 0;
  border-radius: 2px;
  background: transparent;
  color: #ff4081;
}

.reset-button::before {
  content: '';
  position: absolute;
  inset: 0;
  background: currentcolor;
  opacity: 0;
  pointer-events: none;
  transition: opacity 300ms cubic-bezier(0.23, 1, 0.32, 1);
}

.reset-button:hover::before, .reset-button:focus-visible::before {
  opacity: 0.12;
}

.reset-button:active::before {
  opacity: 0.22;
}

.reset-ripple {
  position: absolute;
  border-radius: 50%;
  background: currentcolor;
  pointer-events: none;
  animation: reset-ripple 600ms cubic-bezier(0.23, 1, 0.32, 1) both;
}

@keyframes reset-ripple {
  from { transform: translate(-50%, -50%) scale(0); opacity: 0.24; }
  60% { transform: translate(-50%, -50%) scale(1); opacity: 0.16; }
  to { transform: translate(-50%, -50%) scale(1); opacity: 0; }
}

@media (max-width: 600px) {
  .settings-container {
    padding: 1rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .switch-appearance::before, .switch-appearance::after, .slider-value, .reset-button::before {
    transition: none;
  }

  .reset-ripple {
    display: none;
  }
}
</style>
