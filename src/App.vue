<template>
  <div class="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex flex-col items-center justify-center p-4">
    <h1 class="text-4xl font-bold text-white mb-8">在线钢琴</h1>

    <!-- 音频可视化 -->
    <div class="w-full max-w-4xl mb-8">
      <canvas ref="visualizerCanvas" class="w-full h-32 bg-black bg-opacity-50 rounded-lg"></canvas>
    </div>

    <!-- 控制面板 -->
    <div class="bg-white bg-opacity-10 backdrop-blur-lg rounded-xl p-6 mb-8 w-full max-w-4xl">
      <div class="flex flex-wrap gap-4 items-center justify-center">
        <!-- 录音控制 -->
        <div class="flex gap-2">
          <button
            @click="toggleRecording"
            :class="[
              'px-6 py-3 rounded-lg font-semibold text-white transition-all duration-200',
              isRecording ? 'bg-red-600 hover:bg-red-700' : 'bg-pink-600 hover:bg-pink-700'
            ]"
          >
            {{ isRecording ? '■ Stop' : '● Rec' }}
          </button>
        </div>

        <!-- 回放控制 -->
        <div class="flex gap-2">
          <button
            @click="togglePlayback"
            :disabled="recordedNotes.length === 0 || isRecording"
            class="px-6 py-3 rounded-lg font-semibold text-white bg-green-600 hover:bg-green-700 disabled:bg-gray-500 disabled:cursor-not-allowed transition-all duration-200"
          >
            {{ isPlaying ? '⏸ Pause' : '▶ Play' }}
          </button>
        </div>

        <!-- 速度控制 -->
        <div class="flex items-center gap-2">
          <label class="text-white font-semibold">速度:</label>
          <input
            type="range"
            v-model.number="playbackSpeed"
            min="0.5"
            max="2"
            step="0.1"
            class="w-32 h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer"
          />
          <span class="text-white font-semibold w-12 text-center">{{ playbackSpeed.toFixed(1) }}×</span>
        </div>

        <!-- 音量控制 -->
        <div class="flex items-center gap-2">
          <button
            @click="toggleMute"
            class="px-4 py-3 rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition-all duration-200"
          >
            {{ isMuted ? '🔇' : '🔊' }}
          </button>
          <input
            type="range"
            v-model.number="volume"
            min="0"
            max="100"
            step="1"
            class="w-32 h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer"
          />
          <span class="text-white font-semibold w-12 text-center">{{ isMuted ? 0 : volume }}%</span>
        </div>
      </div>
    </div>

    <!-- 钢琴键盘 -->
    <div class="w-full max-w-6xl">
      <PianoKeyboard
        @keyDown="handleKeyDown"
        @keyUp="handleKeyUp"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import PianoKeyboard from './components/PianoKeyboard.vue'

// 音频上下文
const audioContext = ref<AudioContext | null>(null)
const oscillatorMap = ref<Map<string, OscillatorNode>>(new Map())
const gainNodeMap = ref<Map<string, GainNode>>(new Map())

// 状态
const volume = ref(50)
const isMuted = ref(false)
const isRecording = ref(false)
const isPlaying = ref(false)
const playbackSpeed = ref(1.0)
const pressedKeys = ref<Set<string>>(new Set())
const recordedNotes = ref<Array<{ note: string; frequency: number; startTime: number; endTime: number | null }>>([])
const recordingStartTime = ref<number | null>(null)

// 可视化
const visualizerCanvas = ref<HTMLCanvasElement | null>(null)
const analyser = ref<AnalyserNode | null>(null)
const dataArray = ref<Uint8Array | null>(null)
const animationId = ref<number | null>(null)

// 初始化音频上下文
const initAudioContext = async () => {
  if (!audioContext.value) {
    audioContext.value = new (window.AudioContext || (window as any).webkitAudioContext)()

    // 初始化分析器用于可视化
    analyser.value = audioContext.value.createAnalyser()
    analyser.value.fftSize = 256
    const bufferLength = analyser.value.frequencyBinCount
    dataArray.value = new Uint8Array(bufferLength)

    // 创建主增益节点
    const masterGain = audioContext.value.createGain()
    masterGain.connect(analyser.value)
    analyser.value.connect(audioContext.value.destination)

    // 将 masterGain 保存到 audioContext 中
    ;(audioContext.value as any).masterGain = masterGain

    // 监听音量变化
    watch([volume, isMuted], () => {
      if (masterGain) {
        masterGain.gain.value = isMuted.value ? 0 : volume.value / 100
      }
    }, { immediate: true })

    return masterGain
  } else {
    // 恢复音频上下文（浏览器可能会暂停它）
    if (audioContext.value.state === 'suspended') {
      await audioContext.value.resume()
    }
  }
  return null
}

// 播放音符
const playNote = async (note: string, frequency: number) => {
  await initAudioContext()
  if (!audioContext.value) return

  const masterGain = (audioContext.value as any).masterGain
  if (!masterGain) return

  // 创建振荡器
  const oscillator = audioContext.value.createOscillator()
  const gainNode = audioContext.value.createGain()

  oscillator.type = 'sine'
  oscillator.frequency.setValueAtTime(frequency, audioContext.value.currentTime)

  gainNode.gain.setValueAtTime(0, audioContext.value.currentTime)
  gainNode.gain.linearRampToValueAtTime(0.3, audioContext.value.currentTime + 0.01)

  oscillator.connect(gainNode)
  gainNode.connect(masterGain)

  oscillator.start()

  oscillatorMap.value.set(note, oscillator)
  gainNodeMap.value.set(note, gainNode)

  // 录音
  if (isRecording.value && recordingStartTime.value !== null) {
    const noteData = recordedNotes.value.find(n => n.note === note && n.endTime === null)
    if (!noteData) {
      recordedNotes.value.push({
        note,
        frequency,
        startTime: audioContext.value.currentTime - recordingStartTime.value,
        endTime: null
      })
    }
  }
}

// 停止音符
const stopNote = (note: string) => {
  const oscillator = oscillatorMap.value.get(note)
  const gainNode = gainNodeMap.value.get(note)

  if (oscillator && gainNode && audioContext.value) {
    const currentTime = audioContext.value.currentTime
    gainNode.gain.cancelScheduledValues(currentTime)
    gainNode.gain.setValueAtTime(gainNode.gain.value, currentTime)
    gainNode.gain.linearRampToValueAtTime(0, currentTime + 0.1)

    setTimeout(() => {
      oscillator.stop()
      oscillatorMap.value.delete(note)
      gainNodeMap.value.delete(note)
    }, 100)

    // 录音
    if (isRecording.value) {
      const noteData = recordedNotes.value.find(n => n.note === note && n.endTime === null)
      if (noteData && audioContext.value && recordingStartTime.value !== null) {
        noteData.endTime = audioContext.value.currentTime - recordingStartTime.value
      }
    }
  }
}

// 键盘事件
const handleKeyDown = (note: string, frequency: number) => {
  if (!pressedKeys.value.has(note)) {
    pressedKeys.value.add(note)
    playNote(note, frequency)
  }
}

const handleKeyUp = (note: string) => {
  pressedKeys.value.delete(note)
  stopNote(note)
}

// 录音控制
const toggleRecording = async () => {
  await initAudioContext()

  if (isRecording.value) {
    // 停止录音
    isRecording.value = false

    // 确保所有音符都有结束时间
    recordedNotes.value.forEach(note => {
      if (note.endTime === null && audioContext.value) {
        note.endTime = audioContext.value.currentTime - (recordingStartTime.value || 0)
      }
    })

    recordingStartTime.value = null
  } else {
    // 开始录音
    isRecording.value = true
    recordedNotes.value = []
    recordingStartTime.value = audioContext.value?.currentTime || 0
  }
}

// 回放控制
const togglePlayback = async () => {
  if (isPlaying.value) {
    // 暂停回放
    isPlaying.value = false
  } else {
    // 开始回放
    await initAudioContext()
    if (recordedNotes.value.length > 0 && audioContext.value) {
      isPlaying.value = true
      playBackRecordedNotes()
    }
  }
}

const playBackRecordedNotes = async () => {
  if (!audioContext.value || recordedNotes.value.length === 0) return

  let currentTime = 0

  for (const note of recordedNotes.value) {
    if (!isPlaying.value) break

    // 等待到音符开始时间
    const waitTime = (note.startTime - currentTime) / playbackSpeed.value
    if (waitTime > 0) {
      await new Promise(resolve => setTimeout(resolve, waitTime * 1000))
    }

    // 更新当前时间为音符开始时间
    currentTime = note.startTime

    // 播放音符
    if (note.endTime !== null) {
      await playNote(note.note, note.frequency)

      // 等待到音符结束时间
      const noteDuration = (note.endTime - note.startTime) / playbackSpeed.value
      await new Promise(resolve => setTimeout(() => {
        stopNote(note.note)
        resolve(null)
      }, noteDuration * 1000))

      currentTime = note.endTime
    }
  }

  isPlaying.value = false
}

// 静音控制
const toggleMute = () => {
  isMuted.value = !isMuted.value
}

// 音频可视化
const drawVisualizer = () => {
  if (!visualizerCanvas.value || !analyser.value || !dataArray.value) return

  const canvas = visualizerCanvas.value
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  // 设置画布大小
  const width = canvas.offsetWidth
  const height = canvas.offsetHeight
  canvas.width = width
  canvas.height = height

  const animate = () => {
    animationId.value = requestAnimationFrame(animate)

    // 获取频率数据
    analyser.value?.getByteFrequencyData(dataArray.value!)

    // 清空画布
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'
    ctx.fillRect(0, 0, width, height)

    // 绘制频谱
    const barWidth = (width / dataArray.value!.length) * 2.5
    let barHeight
    let x = 0

    for (let i = 0; i < dataArray.value!.length; i++) {
      barHeight = (dataArray.value![i] / 255) * height

      // 渐变色
      const gradient = ctx.createLinearGradient(0, height - barHeight, 0, height)
      gradient.addColorStop(0, '#8b5cf6')
      gradient.addColorStop(0.5, '#ec4899')
      gradient.addColorStop(1, '#f43f5e')

      ctx.fillStyle = gradient
      ctx.fillRect(x, height - barHeight, barWidth - 1, barHeight)

      x += barWidth
    }
  }

  animate()
}

onMounted(() => {
  // 启动可视化
  drawVisualizer()

  // 监听窗口大小变化
  window.addEventListener('resize', drawVisualizer)
})

onUnmounted(() => {
  // 取消动画
  if (animationId.value) {
    cancelAnimationFrame(animationId.value)
  }

  // 移除事件监听
  window.removeEventListener('resize', drawVisualizer)
})
</script>