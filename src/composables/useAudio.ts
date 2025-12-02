export interface Note {
  frequency: number;
  startTime: number;
  endTime?: number;
  velocity?: number;
}

interface AudioContextType {
  audioContext: AudioContext | null;
  oscillators: Map<number, { oscillator: OscillatorNode; gain: GainNode }>;
  init: () => void;
  playNote: (frequency: number, velocity?: number) => void;
  stopNote: (frequency: number) => void;
  getFrequency: (noteName: string) => number;
}

export const useAudio = (): AudioContextType => {
  let audioContext: AudioContext | null = null;
  const oscillators = new Map<number, { oscillator: OscillatorNode; gain: GainNode }>();

  const init = () => {
    if (!audioContext) {
      audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  };

  const noteFrequencies: Record<string, number> = {
    'C4': 261.63, 'C#4': 277.18, 'D4': 293.66, 'D#4': 311.13,
    'E4': 329.63, 'F4': 349.23, 'F#4': 369.99, 'G4': 392.00,
    'G#4': 415.30, 'A4': 440.00, 'A#4': 466.16, 'B4': 493.88,
    'C5': 523.25, 'C#5': 554.37, 'D5': 587.33, 'D#5': 622.25,
    'E5': 659.25, 'F5': 698.46, 'F#5': 739.99, 'G5': 783.99,
    'G#5': 830.61, 'A5': 880.00, 'A#5': 932.33, 'B5': 987.77
  };

  const getFrequency = (noteName: string): number => {
    return noteFrequencies[noteName] || 0;
  };

  const playNote = (frequency: number, velocity: number = 0.7) => {
    if (!audioContext) init();
    if (!audioContext) return;

    const existingOscillator = oscillators.get(frequency);
    if (existingOscillator) {
      existingOscillator.oscillator.stop();
      existingOscillator.oscillator.disconnect();
      oscillators.delete(frequency);
    }

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;

    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(velocity, audioContext.currentTime + 0.01);

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.start();

    oscillators.set(frequency, { oscillator, gain: gainNode });
  };

  const stopNote = (frequency: number) => {
    if (!audioContext) return;

    const oscillatorData = oscillators.get(frequency);
    if (oscillatorData) {
      const { oscillator, gain } = oscillatorData;
      gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
      oscillator.stop(audioContext.currentTime + 0.1);
      
      setTimeout(() => {
        oscillator.disconnect();
        oscillators.delete(frequency);
      }, 110);
    }
  };

  return {
    audioContext,
    oscillators,
    init,
    playNote,
    stopNote,
    getFrequency
  };
};
