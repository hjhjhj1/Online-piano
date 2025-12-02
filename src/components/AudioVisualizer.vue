<template>
  <div class="visualizer-container bg-gray-900 rounded-lg p-4 shadow-2xl">
    <canvas ref="canvasRef" class="w-full"></canvas>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';
import type { PianoState } from '../store/pianoReducer';

interface Props {
  state: PianoState;
}

const props = defineProps<Props>();
const canvasRef = ref<HTMLCanvasElement | null>(null);

let animationFrameId: number | null = null;
let audioContext: AudioContext | null = null;
let analyser: AnalyserNode | null = null;
let dataArray: Uint8Array | null = null;
let bufferLength: number | null = null;

const initAudioContext = () => {
  try {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    analyser = audioContext.createAnalyser();
    analyser.fftSize = 256;
    bufferLength = analyser.frequencyBinCount;
    dataArray = new Uint8Array(bufferLength);

    const destination = audioContext.createMediaStreamDestination();
    
    // Create a silent oscillator to keep audio context alive
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    gainNode.gain.value = 0;
    oscillator.connect(gainNode);
    gainNode.connect(analyser);
    analyser.connect(destination);
    oscillator.start();

  } catch (error) {
    console.error('Failed to initialize audio context:', error);
  }
};

const draw = () => {
  if (!canvasRef.value || !analyser || !dataArray || !bufferLength) {
    animationFrameId = requestAnimationFrame(draw);
    return;
  }

  const canvas = canvasRef.value;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    animationFrameId = requestAnimationFrame(draw);
    return;
  }

  analyser.getByteFrequencyData(dataArray);

  ctx.fillStyle = '#1f2937';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const barWidth = (canvas.width / bufferLength) * 2.5;
  let x = 0;

  for (let i = 0; i < bufferLength; i++) {
    const barHeight = dataArray[i];

    const gradient = ctx.createLinearGradient(0, canvas.height, 0, canvas.height - barHeight);
    gradient.addColorStop(0, '#3b82f6');
    gradient.addColorStop(1, '#1d4ed8');

    ctx.fillStyle = gradient;
    ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);

    x += barWidth + 2;
  }

  // Add animation based on active notes
  const activeNoteCount = props.state.activeNotes.size;
  if (activeNoteCount > 0) {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 30 + activeNoteCount * 5;
    
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.stroke();
  }

  animationFrameId = requestAnimationFrame(draw);
};

const setupCanvas = () => {
  if (!canvasRef.value) return;
  
  const canvas = canvasRef.value;
  const container = canvas.parentElement;
  if (!container) return;

  canvas.width = container.clientWidth;
  canvas.height = 200;
};

const handleResize = () => {
  setupCanvas();
};

onMounted(() => {
  initAudioContext();
  setupCanvas();
  window.addEventListener('resize', handleResize);
  draw();
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId);
  }
  if (audioContext) {
    audioContext.close();
  }
});

// Redraw when active notes change
watch(() => props.state.activeNotes.size, () => {
  // The animation will update automatically in the draw loop
});
</script>

<style scoped>
.visualizer-container {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
}

canvas {
  display: block;
  border-radius: 0.375rem;
}
</style>
