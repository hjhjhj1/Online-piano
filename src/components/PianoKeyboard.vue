<template>
  <div class="flex justify-center items-end gap-0 relative" style="height: 300px;">
    <!-- 白键 -->
    <div
      v-for="whiteKey in whiteKeys"
      :key="whiteKey.note"
      :class="[
        'white-key',
        'relative inline-block w-16 h-full bg-white rounded-t-lg shadow-lg cursor-pointer transition-all duration-100',
        'hover:bg-gray-100'
      ]"
      @mousedown.prevent="handleMouseDown(whiteKey.note, whiteKey.frequency)"
      @mouseup.prevent="handleMouseUp(whiteKey.note)"
      @mouseleave.prevent="handleMouseUp(whiteKey.note)"
      @touchstart.prevent="handleMouseDown(whiteKey.note, whiteKey.frequency)"
      @touchend.prevent="handleMouseUp(whiteKey.note)"
    >
      <div class="absolute bottom-4 left-0 right-0 text-center text-xs text-gray-600 font-semibold">
        {{ whiteKey.label }}
      </div>
    </div>

    <!-- 黑键 -->
    <div
      v-for="blackKey in blackKeys"
      :key="blackKey.note"
      :style="{ left: blackKey.position + 'px' }"
      :class="[
        'black-key',
        'absolute inline-block w-10 h-2/3 bg-black rounded-t-lg shadow-lg cursor-pointer transition-all duration-100 z-10',
        'hover:bg-gray-800'
      ]"
      @mousedown.prevent="handleMouseDown(blackKey.note, blackKey.frequency)"
      @mouseup.prevent="handleMouseUp(blackKey.note)"
      @mouseleave.prevent="handleMouseUp(blackKey.note)"
      @touchstart.prevent="handleMouseDown(blackKey.note, blackKey.frequency)"
      @touchend.prevent="handleMouseUp(blackKey.note)"
    >
      <div class="absolute bottom-4 left-0 right-0 text-center text-xs text-white font-semibold">
        {{ blackKey.label }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineEmits } from 'vue'

interface Key {
  note: string
  frequency: number
  label: string
  position?: number
}



const emit = defineEmits<{
  keyDown: [note: string, frequency: number]
  keyUp: [note: string]
}>()

// 钢琴键配置
// 频率参考：https://pages.mtu.edu/~suits/notefreqs.html
const whiteKeys: Key[] = [
  { note: 'C4', frequency: 261.63, label: 'A' },
  { note: 'D4', frequency: 293.66, label: 'S' },
  { note: 'E4', frequency: 329.63, label: 'D' },
  { note: 'F4', frequency: 349.23, label: 'F' },
  { note: 'G4', frequency: 392.00, label: 'G' },
  { note: 'A4', frequency: 440.00, label: 'H' },
  { note: 'B4', frequency: 493.88, label: 'J' },
  { note: 'C5', frequency: 523.25, label: 'K' },
  { note: 'D5', frequency: 587.33, label: 'L' },
  { note: 'E5', frequency: 659.25, label: ';' },
]

const blackKeys: Key[] = [
  { note: 'C#4', frequency: 277.18, label: 'W', position: 45 },
  { note: 'D#4', frequency: 311.13, label: 'E', position: 109 },
  { note: 'F#4', frequency: 369.99, label: 'T', position: 237 },
  { note: 'G#4', frequency: 415.30, label: 'Y', position: 301 },
  { note: 'A#4', frequency: 466.16, label: 'U', position: 365 },
  { note: 'C#5', frequency: 554.37, label: 'O', position: 493 },
  { note: 'D#5', frequency: 622.25, label: 'P', position: 557 },
]

const handleMouseDown = (note: string, frequency: number) => {
  emit('keyDown', note, frequency)
}

const handleMouseUp = (note: string) => {
  emit('keyUp', note)
}

// 键盘事件
const handleKeyDown = (event: KeyboardEvent) => {
  const key = event.key.toUpperCase()

  // 白键
  const whiteKey = whiteKeys.find(k => k.label.toUpperCase() === key)
  if (whiteKey) {
    event.preventDefault()
    emit('keyDown', whiteKey.note, whiteKey.frequency)
  }

  // 黑键
  const blackKey = blackKeys.find(k => k.label.toUpperCase() === key)
  if (blackKey) {
    event.preventDefault()
    emit('keyDown', blackKey.note, blackKey.frequency)
  }
}

const handleKeyUp = (event: KeyboardEvent) => {
  const key = event.key.toUpperCase()

  // 白键
  const whiteKey = whiteKeys.find(k => k.label.toUpperCase() === key)
  if (whiteKey) {
    event.preventDefault()
    emit('keyUp', whiteKey.note)
  }

  // 黑键
  const blackKey = blackKeys.find(k => k.label.toUpperCase() === key)
  if (blackKey) {
    event.preventDefault()
    emit('keyUp', blackKey.note)
  }
}

// 添加键盘事件监听
const addKeyboardListeners = () => {
  window.addEventListener('keydown', handleKeyDown)
  window.addEventListener('keyup', handleKeyUp)
}

// 移除键盘事件监听
const removeKeyboardListeners = () => {
  window.removeEventListener('keydown', handleKeyDown)
  window.removeEventListener('keyup', handleKeyUp)
}

// 组件挂载时添加键盘事件监听
addKeyboardListeners()

// 组件卸载时移除键盘事件监听
import { onUnmounted } from 'vue'
onUnmounted(() => {
  removeKeyboardListeners()
})
</script>

<style scoped>
.white-key {
  user-select: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
}

.black-key {
  user-select: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
}
</style>