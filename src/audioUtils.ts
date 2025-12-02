import { AudioContext, OscillatorNode, GainNode } from 'standardized-audio-context';
import { PianoKey } from './types';

interface ActiveOscillator {
  oscillator: OscillatorNode;
  gain: GainNode;
}

const activeOscillators: Record<string, ActiveOscillator> = {};

export function playNote(
  key: PianoKey,
  audioContext: AudioContext,
  volume: number,
  isMuted: boolean
): void {
  if (activeOscillators[key.key]) {
    stopNote(key.key);
  }

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.frequency.value = key.frequency;
  oscillator.type = 'triangle';

  gain.gain.value = isMuted ? 0 : volume;

  oscillator.connect(gain);
  gain.connect(audioContext.destination);

  oscillator.start();

  activeOscillators[key.key] = { oscillator, gain };
}

export function stopNote(key: string): void {
  const oscillatorData = activeOscillators[key];
  if (oscillatorData) {
    oscillatorData.gain.gain.exponentialRampToValueAtTime(0.001, oscillatorData.oscillator.context.currentTime + 0.1);
    setTimeout(() => {
      oscillatorData.oscillator.stop();
      oscillatorData.oscillator.disconnect();
      oscillatorData.gain.disconnect();
      delete activeOscillators[key];
    }, 100);
  }
}

export function updateVolume(volume: number, isMuted: boolean): void {
  Object.values(activeOscillators).forEach(osc => {
    osc.gain.gain.value = isMuted ? 0 : volume;
  });
}

export function drawVisualization(
  canvas: HTMLCanvasElement,
  audioContext: AudioContext,
  analyser: AnalyserNode
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const bufferLength = analyser.frequencyBinCount;
  const dataArray = new Uint8Array(bufferLength);

  function draw() {
    requestAnimationFrame(draw);

    analyser.getByteFrequencyData(dataArray);

    ctx.fillStyle = 'rgba(102, 126, 234, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const barWidth = (canvas.width / bufferLength) * 2.5;
    let x = 0;

    for (let i = 0; i < bufferLength; i++) {
      const barHeight = (dataArray[i] / 255) * canvas.height;

      const r = 102 + (dataArray[i] / 255) * 74;
      const g = 126 + (dataArray[i] / 255) * 118;
      const b = 234 + (dataArray[i] / 255) * (-162);

      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);

      x += barWidth + 1;
    }
  }

  draw();
}
