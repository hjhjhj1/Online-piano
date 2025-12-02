<template>
  <div class="piano-container">
    <div class="piano-keyboard flex items-end h-64 gap-0.5">
      <div
        v-for="note in whiteKeys"
        :key="note.name"
        :class="[
          'piano-key white-key relative h-full flex items-end justify-center pb-4 rounded-t-lg border-2',
          activeNotes.has(frequencies[note.name])
            ? 'bg-blue-400 border-blue-600' 
            : 'bg-white border-gray-300 shadow-lg'
        ]"
        @mousedown.prevent="handleNoteDown(note.name)"
        @mouseup.prevent="handleNoteUp(note.name)"
        @mouseleave.prevent="handleNoteUp(note.name)"
        @touchstart.prevent="handleNoteDown(note.name)"
        @touchend.prevent="handleNoteUp(note.name)"
      >
        <span class="text-sm font-medium text-gray-700">{{ note.label }}</span>
        
        <div
          v-for="blackKey in note.blackKeys"
          :key="blackKey"
          :class="[
            'piano-key black-key absolute top-0 right-0 w-full h-2/3 rounded-t-lg border-2 z-10',
            activeNotes.has(frequencies[blackKey])
              ? 'bg-blue-700 border-blue-900' 
              : 'bg-gray-900 border-gray-700 shadow-lg'
          ]"
          :style="{ width: '70%', right: '-35%' }"
          @mousedown.prevent="handleNoteDown(blackKey)"
          @mouseup.prevent="handleNoteUp(blackKey)"
          @mouseleave.prevent="handleNoteUp(blackKey)"
          @touchstart.prevent="handleNoteDown(blackKey)"
          @touchend.prevent="handleNoteUp(blackKey)"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useAudio } from '../composables/useAudio';

interface Props {
  activeNotes: Set<number>;
}

interface PianoKey {
  name: string;
  label: string;
  blackKeys?: string[];
}

const props = defineProps<Props>();
const emit = defineEmits<{
  'note-down': [noteName: string];
  'note-up': [noteName: string];
}>();

const { getFrequency } = useAudio();

const frequencies = computed(() => {
  const freq: Record<string, number> = {};
  whiteKeys.forEach(wk => {
    freq[wk.name] = getFrequency(wk.name);
    wk.blackKeys?.forEach(bk => {
      freq[bk] = getFrequency(bk);
    });
  });
  return freq;
});

const whiteKeys: PianoKey[] = [
  { name: 'C4', label: 'C', blackKeys: ['C#4'] },
  { name: 'D4', label: 'D', blackKeys: ['D#4'] },
  { name: 'E4', label: 'E' },
  { name: 'F4', label: 'F', blackKeys: ['F#4'] },
  { name: 'G4', label: 'G', blackKeys: ['G#4'] },
  { name: 'A4', label: 'A', blackKeys: ['A#4'] },
  { name: 'B4', label: 'B' },
  { name: 'C5', label: 'C', blackKeys: ['C#5'] },
  { name: 'D5', label: 'D', blackKeys: ['D#5'] },
  { name: 'E5', label: 'E' },
  { name: 'F5', label: 'F', blackKeys: ['F#5'] },
  { name: 'G5', label: 'G', blackKeys: ['G#5'] },
  { name: 'A5', label: 'A', blackKeys: ['A#5'] },
  { name: 'B5', label: 'B' }
];

const handleNoteDown = (noteName: string) => {
  emit('note-down', noteName);
};

const handleNoteUp = (noteName: string) => {
  emit('note-up', noteName);
};
</script>

<style scoped>
.piano-container {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
}

.piano-keyboard {
  user-select: none;
  -webkit-user-select: none;
}

.piano-key {
  cursor: pointer;
  transition: all 0.1s ease;
}

.piano-key:active {
  transform: translateY(1px);
}

.white-key {
  flex: 1;
  min-width: 60px;
}

.black-key {
  height: 66.67%;
}

.piano-key:hover {
  filter: brightness(0.95);
}
</style>
