<template>
  <div class="min-h-screen flex flex-col items-center justify-center p-8">
    <div class="w-full max-w-6xl mx-auto">
      <h1 class="text-5xl font-bold text-white text-center mb-8 drop-shadow-lg">
        🎹 在线钢琴
      </h1>

      <!-- 音频可视化 -->
      <div class="w-full h-32 bg-black/30 rounded-lg mb-6 overflow-hidden backdrop-blur-sm">
        <canvas ref="canvasRef" class="w-full h-full"></canvas>
      </div>

      <!-- 控制面板 -->
      <div class="bg-white/10 backdrop-blur-lg rounded-lg p-6 mb-6">
        <div class="flex flex-wrap gap-6 items-center justify-center">
          <!-- 录音控制 -->
          <div class="flex gap-3">
            <button
              @click="handleStartRecord"
              :disabled="state.recording.isRecording || state.recording.isPlaying"
              class="px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              ● Rec
            </button>
            <button
              @click="handleStopRecord"
              :disabled="!state.recording.isRecording"
              class="px-6 py-3 bg-gray-500 hover:bg-gray-600 text-white rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              ■ Stop
            </button>
          </div>

          <!-- 回放控制 -->
          <div class="flex gap-3 items-center">
            <button
              @click="handlePlay"
              :disabled="state.recording.isRecording || state.recording.isPlaying || state.recording.notes.length === 0"
              class="px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              ▶ Play
            </button>
            <button
              @click="handleStopPlay"
              :disabled="!state.recording.isPlaying"
              class="px-6 py-3 bg-gray-500 hover:bg-gray-600 text-white rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              ⏹ Stop
            </button>
            <button
              @click="handleClearRecord"
              :disabled="state.recording.isRecording || state.recording.isPlaying"
              class="px-4 py-2 bg-gray-400 hover:bg-gray-500 text-white rounded-lg text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              🗑 Clear
            </button>
          </div>

          <!-- 播放速度 -->
          <div class="flex flex-col items-center gap-2">
            <label class="text-white text-sm font-medium">速度: {{ state.playbackSpeed }}×</label>
            <input
              type="range"
              min="0.5"
              max="2"
              step="0.1"
              :value="state.playbackSpeed"
              @input="handleSpeedChange"
              class="w-32"
            />
          </div>

          <!-- 音量控制 -->
          <div class="flex items-center gap-4">
            <button
              @click="handleToggleMute"
              class="text-2xl text-white hover:text-gray-300 transition-colors"
            >
              {{ state.isMuted ? '🔇' : '🔊' }}
            </button>
            <div class="flex items-center gap-2">
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                :value="state.volume"
                @input="handleVolumeChange"
                class="w-48"
              />
              <span class="text-white text-sm w-12 text-right">{{ Math.round(state.volume * 100) }}%</span>
            </div>
          </div>
        </div>

        <!-- 录制状态 -->
        <div class="mt-4 text-center">
          <span v-if="state.recording.isRecording" class="text-red-400 font-semibold animate-pulse">
            🟥 正在录音...
          </span>
          <span v-else-if="state.recording.isPlaying" class="text-green-400 font-semibold">
            ▶️ 正在回放...
          </span>
          <span v-else class="text-white/70">
            {{ state.recording.notes.length > 0 ? `已录制 ${state.recording.notes.length} 个音符` : '准备就绪' }}
          </span>
        </div>
      </div>

      <!-- 钢琴键盘 -->
      <div class="bg-black/20 rounded-lg p-8 backdrop-blur-sm">
        <div class="flex items-start relative" style="height: 200px;">
          <div
            v-for="key in PIANO_KEYS"
            :key="key.key"
            :class="[
              'relative transition-all duration-100 cursor-pointer select-none',
              key.type === 'white'
                ? 'w-16 h-full bg-white rounded-b-lg border border-gray-700 hover:bg-gray-100'
                : 'w-12 h-3/5 bg-black rounded-b-lg absolute -translate-x-1/2 z-10 hover:bg-gray-800',
              state.activeNotes.includes(key.key) ? (key.type === 'white' ? 'bg-blue-200' : 'bg-blue-900') : ''
            ]"
            :style="key.type === 'black' ? { left: `${(key.index * 100) / PIANO_KEYS.length + 7.5}%` } : {}"
            @mousedown="() => handleKeyDown(key.key)"
            @mouseup="() => handleKeyUp(key.key)"
            @mouseleave="() => handleKeyUp(key.key)"
          >
            <div class="absolute bottom-4 w-full text-center text-sm font-semibold">
              <span :class="key.type === 'white' ? 'text-gray-800' : 'text-white'">
                {{ key.key.toUpperCase() }}
              </span>
              <div class="text-xs mt-1 opacity-70">{{ key.name }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 按键提示 -->
      <div class="mt-6 text-center text-white/80">
        <p class="text-sm">使用键盘按键 A-W-S-E-D-F-T-G-Y-H-U-J-K-O-L-P-;-') 演奏钢琴</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watchEffect, onMounted, onBeforeUnmount } from 'vue';

// 手动实现 useReducer
function useReducer<S, A>(reducer: (state: S, action: A) => S, initialState: S) {
  const state = reactive({ ...initialState }) as S;

  const dispatch = (action: A) => {
    const newState = reducer({ ...state }, action);
    Object.assign(state, newState);
  };

  return [state, dispatch] as const;
}
import { reducer, initialState } from './reducer';
import { PIANO_KEYS, KEY_MAP } from './constants';
import { playNote, stopNote, updateVolume, drawVisualization } from './audioUtils';
import { Note } from './types';

const [state, dispatch] = useReducer(reducer, initialState);
const canvasRef = ref<HTMLCanvasElement | null>(null);
let analyser: AnalyserNode | null = null;
let heldKeys = new Set<string>();

// 初始化AudioContext
const initAudioContext = () => {
  if (!state.audioContext) {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    const audioContext = new AudioContext();

    // 创建分析器用于可视化
    analyser = audioContext.createAnalyser();
    analyser.fftSize = 256;
    analyser.connect(audioContext.destination);

    dispatch({ type: 'SET_AUDIO_CONTEXT', payload: audioContext });

    if (canvasRef.value) {
      drawVisualization(canvasRef.value, audioContext, analyser);
    }
  }
};

// 处理按键按下
const handleKeyDown = (key: string) => {
  initAudioContext();

  const pianoKey = KEY_MAP[key];
  if (!pianoKey || heldKeys.has(key)) return;

  heldKeys.add(key);
  dispatch({ type: 'ADD_ACTIVE_NOTE', payload: key });

  if (state.audioContext) {
    playNote(pianoKey, state.audioContext, state.volume, state.isMuted);
  }

  // 记录音符开始时间
  if (state.recording.isRecording) {
    (window as any).currentNoteStartTime = Date.now();
    (window as any).currentNoteKey = key;
  }
};

// 处理按键松开
const handleKeyUp = (key: string) => {
  const pianoKey = KEY_MAP[key];
  if (!pianoKey) return;

  heldKeys.delete(key);
  dispatch({ type: 'REMOVE_ACTIVE_NOTE', payload: key });
  stopNote(key);

  // 完成音符记录
  if (state.recording.isRecording && (window as any).currentNoteKey === key) {
    const note: Note = {
      key,
      name: pianoKey.name,
      frequency: pianoKey.frequency,
      startTime: (window as any).currentNoteStartTime - state.recording.startTime,
      endTime: Date.now() - state.recording.startTime
    };
    dispatch({ type: 'ADD_NOTE', payload: note });
  }
};

// 键盘事件监听
const onKeyDown = (e: KeyboardEvent) => {
  if (e.repeat) return;
  handleKeyDown(e.key.toLowerCase());
};

const onKeyUp = (e: KeyboardEvent) => {
  handleKeyUp(e.key.toLowerCase());
};

// 录音控制
const handleStartRecord = () => {
  dispatch({ type: 'START_RECORDING' });
};

const handleStopRecord = () => {
  dispatch({ type: 'STOP_RECORDING' });
};

const handleClearRecord = () => {
  dispatch({ type: 'CLEAR_RECORDING' });
};

// 回放控制
const handlePlay = async () => {
  if (state.recording.notes.length === 0) return;

  dispatch({ type: 'START_PLAYBACK' });
  initAudioContext();

  const speed = state.playbackSpeed;
  let lastTime = 0;

  for (const note of state.recording.notes) {
    if (!state.recording.isPlaying) break;

    // 等待到音符开始时间
    const delay = (note.startTime - lastTime) / speed;
    await new Promise(resolve => setTimeout(resolve, delay));

    // 播放音符
    const pianoKey = KEY_MAP[note.key];
    if (pianoKey && state.audioContext) {
      dispatch({ type: 'ADD_ACTIVE_NOTE', payload: note.key });
      playNote(pianoKey, state.audioContext, state.volume, state.isMuted);

      // 自动松开音符
      const noteDuration = (note.endTime - note.startTime) / speed;
      setTimeout(() => {
        dispatch({ type: 'REMOVE_ACTIVE_NOTE', payload: note.key });
        stopNote(note.key);
      }, noteDuration);
    }

    lastTime = note.startTime;
  }

  // 回放结束
  setTimeout(() => {
    dispatch({ type: 'STOP_PLAYBACK' });
  }, 100);
};

const handleStopPlay = () => {
  dispatch({ type: 'STOP_PLAYBACK' });
  heldKeys.clear();
  Object.keys(KEY_MAP).forEach(key => stopNote(key));
};

// 速度调节
const handleSpeedChange = (e: Event) => {
  const target = e.target as HTMLInputElement;
  dispatch({ type: 'SET_PLAYBACK_SPEED', payload: parseFloat(target.value) });
};

// 音量控制
const handleVolumeChange = (e: Event) => {
  const target = e.target as HTMLInputElement;
  const volume = parseFloat(target.value);
  dispatch({ type: 'SET_VOLUME', payload: volume });
  updateVolume(volume, state.isMuted);
};

const handleToggleMute = () => {
  dispatch({ type: 'TOGGLE_MUTE' });
  updateVolume(state.volume, !state.isMuted);
};

// 生命周期
onMounted(() => {
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  // 适配画布大小
  if (canvasRef.value) {
    const canvas = canvasRef.value;
    const rect = canvas.parentElement?.getBoundingClientRect();
    if (rect) {
      canvas.width = rect.width;
      canvas.height = rect.height;
    }
  }
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown);
  window.removeEventListener('keyup', onKeyUp);
});
</script>
