<template>
  <div class="control-panel bg-white/95 backdrop-blur-sm rounded-lg p-6 shadow-2xl">
    <div class="controls flex flex-wrap gap-6 items-center justify-center">
      <!-- Recording Controls -->
      <div class="record-controls flex flex-col items-center gap-2">
        <button
          :class="[
            'control-btn flex items-center gap-3 px-8 py-4 rounded-lg text-lg font-semibold transition-all shadow-lg hover:shadow-xl',
            state.isRecording
              ? 'bg-red-500 text-white hover:bg-red-600 animate-pulse' 
              : 'bg-red-400 text-white hover:bg-red-500'
          ]"
          @click="handleRecordClick"
        >
          <svg v-if="!state.isRecording" class="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9 7v6a1 1 0 002 0V7a1 1 0 00-2 0z"/>
          </svg>
          <svg v-else class="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clip-rule="evenodd"/>
          </svg>
          <span>{{ state.isRecording ? '■ Stop' : '● Rec' }}</span>
        </button>
        <span class="text-sm text-gray-600">
          {{ state.isRecording ? '正在录音...' : '点击开始录音' }}
        </span>
      </div>

      <!-- Playback Controls -->
      <div class="playback-controls flex flex-col items-center gap-2">
        <button
          :class="[
            'control-btn flex items-center gap-3 px-8 py-4 rounded-lg text-lg font-semibold transition-all shadow-lg hover:shadow-xl',
            state.isPlaying
              ? 'bg-green-400 text-white hover:bg-green-500' 
              : 'bg-green-500 text-white hover:bg-green-600'
          ]"
          @click="handlePlayClick"
        >
          <svg v-if="!state.isPlaying" class="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
            <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z"/>
          </svg>
          <svg v-else class="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd"/>
          </svg>
          <span>{{ state.isPlaying ? '■ Stop' : '▶ Play' }}</span>
        </button>
        <span class="text-sm text-gray-600">
          播放速度: {{ (state.playbackSpeed * 100).toFixed(0) }}%
        </span>
      </div>

      <!-- Speed Control -->
      <div class="speed-control flex flex-col items-center gap-2 flex-1 min-w-[300px]">
        <label class="text-sm font-medium text-gray-700">播放速度调节</label>
        <div class="flex items-center gap-4 w-full">
          <span class="text-sm text-gray-600 font-medium w-10">0.5×</span>
          <input
            type="range"
            min="0.5"
            max="2"
            step="0.1"
            :value="state.playbackSpeed"
            @input="handleSpeedChange"
            class="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
          <span class="text-sm text-gray-600 font-medium w-10 text-right">2×</span>
        </div>
        <div class="flex gap-2 flex-wrap justify-center">
          <button
            v-for="speed in [0.5, 0.75, 1, 1.25, 1.5, 2]"
            :key="speed"
            :class="[
              'speed-btn px-4 py-2 rounded-md text-sm font-medium transition-all',
              state.playbackSpeed === speed
                ? 'bg-blue-600 text-white shadow-md' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            ]"
            @click="handleSpeedSelect(speed)"
          >
            {{ speed.toFixed(2) }}×
          </button>
        </div>
      </div>

      <!-- Clear Button -->
      <button
        class="control-btn flex items-center gap-3 px-8 py-4 rounded-lg text-lg font-semibold transition-all shadow-lg hover:shadow-xl bg-gray-500 text-white hover:bg-gray-600"
        @click="handleClearClick"
      >
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
        </svg>
        <span>清空录音</span>
      </button>
    </div>

    <!-- Recording Status -->
    <div class="status mt-4 text-center">
      <div v-if="state.recordedNotes.length > 0" class="inline-flex items-center gap-2 bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-medium">
        <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
        </svg>
        <span>已记录 {{ state.recordedNotes.length }} 个音符</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { PianoState, PianoAction } from '../store/pianoReducer';

interface Props {
  state: PianoState;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  'dispatch': [action: PianoAction];
  'play-click': [];
  'stop-click': [];
}>();

const handleRecordClick = () => {
  if (props.state.isRecording) {
    emit('dispatch', { type: 'STOP_RECORDING' });
  } else {
    emit('dispatch', { type: 'START_RECORDING' });
  }
};

const handlePlayClick = () => {
  if (props.state.isPlaying) {
    emit('dispatch', { type: 'TOGGLE_PLAYBACK', payload: false });
    emit('stop-click');
  } else {
    emit('dispatch', { type: 'TOGGLE_PLAYBACK', payload: true });
    emit('play-click');
  }
};

const handleSpeedChange = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const speed = parseFloat(target.value);
  emit('dispatch', { type: 'SET_PLAYBACK_SPEED', payload: speed });
};

const handleSpeedSelect = (speed: number) => {
  emit('dispatch', { type: 'SET_PLAYBACK_SPEED', payload: speed });
};

const handleClearClick = () => {
  emit('dispatch', { type: 'CLEAR_RECORDED_NOTES' });
  if (props.state.isPlaying) {
    emit('dispatch', { type: 'TOGGLE_PLAYBACK', payload: false });
    emit('stop-click');
  }
};
</script>

<style scoped>
.control-panel {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
}

.controls {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  align-items: center;
  justify-content: center;
}

.control-btn {
  cursor: pointer;
  transition: all 0.2s ease;
}

.control-btn:active {
  transform: translateY(1px);
}

.speed-btn {
  cursor: pointer;
  transition: all 0.2s ease;
}

.speed-btn:active {
  transform: translateY(1px);
}

input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #3b82f6;
  cursor: pointer;
}

input[type="range"]::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #3b82f6;
  cursor: pointer;
  border: none;
}
</style>
