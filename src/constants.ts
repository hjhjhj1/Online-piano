import { PianoKey } from './types';

export const PIANO_KEYS: PianoKey[] = [
  { key: 'a', name: 'C4', frequency: 261.63, type: 'white', octave: 4 },
  { key: 'w', name: 'C#4', frequency: 277.18, type: 'black', octave: 4 },
  { key: 's', name: 'D4', frequency: 293.66, type: 'white', octave: 4 },
  { key: 'e', name: 'D#4', frequency: 311.13, type: 'black', octave: 4 },
  { key: 'd', name: 'E4', frequency: 329.63, type: 'white', octave: 4 },
  { key: 'f', name: 'F4', frequency: 349.23, type: 'white', octave: 4 },
  { key: 't', name: 'F#4', frequency: 369.99, type: 'black', octave: 4 },
  { key: 'g', name: 'G4', frequency: 392.00, type: 'white', octave: 4 },
  { key: 'y', name: 'G#4', frequency: 415.30, type: 'black', octave: 4 },
  { key: 'h', name: 'A4', frequency: 440.00, type: 'white', octave: 4 },
  { key: 'u', name: 'A#4', frequency: 466.16, type: 'black', octave: 4 },
  { key: 'j', name: 'B4', frequency: 493.88, type: 'white', octave: 4 },
  { key: 'k', name: 'C5', frequency: 523.25, type: 'white', octave: 5 },
  { key: 'o', name: 'C#5', frequency: 554.37, type: 'black', octave: 5 },
  { key: 'l', name: 'D5', frequency: 587.33, type: 'white', octave: 5 },
  { key: 'p', name: 'D#5', frequency: 622.25, type: 'black', octave: 5 },
  { key: ';', name: 'E5', frequency: 659.25, type: 'white', octave: 5 },
  { key: '\'', name: 'F5', frequency: 698.46, type: 'white', octave: 5 },
];

export const KEY_MAP: Record<string, PianoKey> = PIANO_KEYS.reduce((map, key) => {
  map[key.key] = key;
  return map;
}, {} as Record<string, PianoKey>);
