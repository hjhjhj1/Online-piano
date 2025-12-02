<template>
  <div class="app min-h-screen flex flex-col items-center justify-center p-8">
    <header class="mb-8 text-center">
      <h1 class="text-5xl font-bold text-white mb-2 shadow-lg">🎹 在线钢琴</h1>
      <p class="text-white/90 text-lg">带音频可视化与键盘演奏的音乐创作工具</p>
    </header>

    <!-- Audio Visualizer -->
    <div class="mb-8 w-full">
      <AudioVisualizer :state="state" />
    </div>

    <!-- Piano Keyboard -->
    <div class="mb-8 w-full">
      <PianoKeyboard
        :activeNotes="state.activeNotes"
        @note-down="handleNoteDown"
        @note-up="handleNoteUp"
      />
    </div>

    <!-- Control Panel -->
    <div class="w-full">
      <ControlPanel
        :state="state"
        @dispatch="handleDispatch"
        @play-click="handlePlayback"
        @stop-click="handleStopPlayback"
      />
    </div>

    <!-- Instructions -->
    <div class="mt-8 text-white/80 text-sm text-center">
      <p>💡 使用鼠标点击琴键演奏 | 支持键盘快捷键（A-K为白键，W-E-T-Y-U为黑键）</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted, onUnmounted } from 'vue';
import PianoKeyboard from './components/PianoKeyboard.vue';
import AudioVisualizer from './components/AudioVisualizer.vue';
import ControlPanel from './components/ControlPanel.vue';
import { useAudio, type Note } from './composables/useAudio';
import { type PianoAction } from './store/pianoReducer';

interface PianoState {
  isRecording: boolean;
  isPlaying: boolean;
  recordedNotes: Note[];
  activeNotes: Set<number>;
  playbackSpeed: number;
  currentTime: number;
}

const state: PianoState = reactive({
  isRecording: false,
  isPlaying: false,
  recordedNotes: [],
  activeNotes: new Set(),
  playbackSpeed: 1.0,
  currentTime: 0
});

const dispatch = (action: any) => {
  switch (action.type) {
    case 'START_RECORDING':
      state.isRecording = true;
      state.recordedNotes = [];
      state.currentTime = performance.now();
      break;
    case 'STOP_RECORDING':
      state.isRecording = false;
      break;
    case 'ADD_RECORDED_NOTE':
      state.recordedNotes.push(action.payload);
      break;
    case 'CLEAR_RECORDED_NOTES':
      state.recordedNotes = [];
      break;
    case 'TOGGLE_PLAYBACK':
      state.isPlaying = action.payload;
      break;
    case 'SET_PLAYBACK_SPEED':
      state.playbackSpeed = action.payload;
      break;
    case 'ADD_ACTIVE_NOTE':
      state.activeNotes.add(action.payload);
      break;
    case 'REMOVE_ACTIVE_NOTE':
      state.activeNotes.delete(action.payload);
      break;
    case 'CLEAR_ACTIVE_NOTES':
      state.activeNotes.clear();
      break;
    case 'SET_CURRENT_TIME':
      state.currentTime = action.payload;
      break;
  }
};
const { init, playNote, stopNote, getFrequency } = useAudio();

// 记录当前活动的音符和录音状态
const activeNoteMap = new Map<number, { noteName: string; startTime: number }>();
let playbackInterval: NodeJS.Timeout | null = null;
let currentPlaybackIndex = 0;

const handleDispatch = (action: PianoAction) => {
  dispatch(action);
};

const handleNoteDown = (noteName: string) => {
  const frequency = getFrequency(noteName);
  if (frequency === 0) return;

  // 播放音符
  playNote(frequency, 0.7);

  // 记录开始时间用于录音
  const startTime = performance.now() - state.currentTime;

  if (state.isRecording) {
    activeNoteMap.set(frequency, { noteName, startTime });
  }

  // 更新活动音符状态
  dispatch({ type: 'ADD_ACTIVE_NOTE', payload: frequency });
};

const handleNoteUp = (noteName: string) => {
  const frequency = getFrequency(noteName);
  if (frequency === 0) return;

  // 停止音符
  stopNote(frequency);

  // 记录音符结束时间用于录音
  if (state.isRecording) {
    const noteData = activeNoteMap.get(frequency);
    if (noteData) {
      const endTime = performance.now() - state.currentTime;
      const note: Note = {
        frequency,
        startTime: noteData.startTime,
        endTime
      };
      dispatch({ type: 'ADD_RECORDED_NOTE', payload: note });
      activeNoteMap.delete(frequency);
    }
  }

  // 移除活动音符状态
  dispatch({ type: 'REMOVE_ACTIVE_NOTE', payload: frequency });
};

const handlePlayback = async () => {
  if (state.recordedNotes.length === 0) return;

  currentPlaybackIndex = 0;
  const playbackStartTime = performance.now();

  // 播放所有音符
  for (let i = 0; i < state.recordedNotes.length && state.isPlaying; i++) {
    const note = state.recordedNotes[i];
    const delay = Math.max(0, (note.startTime / state.playbackSpeed) - (performance.now() - playbackStartTime));

    await new Promise(resolve => setTimeout(resolve, delay));
    if (!state.isPlaying) break;

    playNote(note.frequency, 0.7);
    dispatch({ type: 'ADD_ACTIVE_NOTE', payload: note.frequency });

    const duration = note.endTime ? (note.endTime - note.startTime) / state.playbackSpeed : 500;
    setTimeout(() => {
      stopNote(note.frequency);
      dispatch({ type: 'REMOVE_ACTIVE_NOTE', payload: note.frequency });
    }, duration);
  }

  if (state.isPlaying) {
    dispatch({ type: 'TOGGLE_PLAYBACK', payload: false });
  }
};

const handleStopPlayback = () => {
  // 停止所有活动音符
  state.activeNotes.forEach(frequency => {
    stopNote(frequency);
  });
  dispatch({ type: 'CLEAR_ACTIVE_NOTES' });

  if (playbackInterval) {
    clearInterval(playbackInterval);
    playbackInterval = null;
  }
  currentPlaybackIndex = 0;
};

// 键盘处理
const onKeyDown = (note: string, frequency: number) => {
  const currentTime = performance.now();
  if (state.isRecording) {
    const newNote: Note = {
      frequency,
      startTime: currentTime - state.currentTime,
      endTime: null
    };
    dispatch({ type: 'ADD_RECORDED_NOTE', payload: newNote });
    (window as any).noteStartTimes.set(frequency, currentTime);
  }
  playNote(frequency);
  dispatch({ type: 'ADD_ACTIVE_NOTE', payload: frequency });
};

const onKeyUp = (frequency: number) => {
  stopNote(frequency);
  dispatch({ type: 'REMOVE_ACTIVE_NOTE', payload: frequency });
  if (state.isRecording && (window as any).noteStartTimes.has(frequency)) {
    const startTime = (window as any).noteStartTimes.get(frequency);
    const noteIndex = state.recordedNotes.findIndex(note => note.frequency === frequency && note.endTime === null);
    if (noteIndex !== -1) {
      const updatedNote: Note = {
        ...state.recordedNotes[noteIndex],
        endTime: performance.now() - state.currentTime
      };
      state.recordedNotes[noteIndex] = updatedNote;
    }
    (window as any).noteStartTimes.delete(frequency);
  }
};

// 录制播放
const toggleRecording = () => {
  if (!state.isRecording) {
    dispatch({ type: 'START_RECORDING', payload: performance.now() });
    (window as any).noteStartTimes.clear();
  } else {
    dispatch({ type: 'STOP_RECORDING' });
  }
};

const togglePlayback = () => {
  if (!state.isPlaying && state.recordedNotes.length === 0) return;
  const newState = !state.isPlaying;
  dispatch({ type: 'TOGGLE_PLAYBACK', payload: newState });
  if (newState) {
    playRecordings();
  }
};

const clearRecording = () => {
  dispatch({ type: 'CLEAR_RECORDED_NOTES' });
};

const setPlaybackSpeed = (speed: number) => {
  dispatch({ type: 'SET_PLAYBACK_SPEED', payload: speed });
};

const getActiveNotesList = (): string[] => {
  return Array.from(state.activeNotes).map(freq => freq.toString());
};

// 键盘快捷键支持
const keyMap: Record<string, string> = {
  'a': 'C4', 'w': 'C#4',
  's': 'D4', 'e': 'D#4',
  'd': 'E4',
  'f': 'F4', 't': 'F#4',
  'g': 'G4', 'y': 'G#4',
  'h': 'A4', 'u': 'A#4',
  'j': 'B4',
  'k': 'C5', 'o': 'C#5',
  'l': 'D5', 'p': 'D#5'
};

const handleKeyDown = (event: KeyboardEvent) => {
  if (event.repeat) return; // 防止按住键重复触发

  const key = event.key.toLowerCase();
  const noteName = keyMap[key];

  if (noteName) {
    event.preventDefault();
    handleNoteDown(noteName);
  }
};

const handleKeyUp = (event: KeyboardEvent) => {
  const key = event.key.toLowerCase();
  const noteName = keyMap[key];

  if (noteName) {
    event.preventDefault();
    handleNoteUp(noteName);
  }
};

onMounted(() => {
  // 初始化音频上下文
  init();
  (window as any).noteStartTimes = new Map();

  // 添加键盘事件监听
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);
});

onUnmounted(() => {
  // 移除键盘事件监听
  window.removeEventListener('keydown', handleKeyDown);
  window.removeEventListener('keyup', handleKeyUp);

  // 停止所有音频
  handleStopPlayback();
});
</script>

<style scoped>
.app {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
  padding: 2rem;
}

header h1 {
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

@media (max-width: 768px) {
  header h1 {
    font-size: 2.5rem;
  }

  .app {
    padding: 1rem;
  }
}
</style>
