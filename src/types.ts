export interface Note {
  frequency: number;
  startTime: number;
  endTime: number;
  key: string;
  name: string;
}

export interface Recording {
  isRecording: boolean;
  isPlaying: boolean;
  notes: Note[];
  startTime: number;
}

export interface AppState {
  volume: number;
  isMuted: boolean;
  playbackSpeed: number;
  recording: Recording;
  activeNotes: string[];
  audioContext: AudioContext | null;
}

export type AppAction =
  | { type: 'SET_VOLUME'; payload: number }
  | { type: 'TOGGLE_MUTE' }
  | { type: 'START_RECORDING' }
  | { type: 'STOP_RECORDING' }
  | { type: 'ADD_NOTE'; payload: Note }
  | { type: 'START_PLAYBACK' }
  | { type: 'STOP_PLAYBACK' }
  | { type: 'CLEAR_RECORDING' }
  | { type: 'SET_PLAYBACK_SPEED'; payload: number }
  | { type: 'ADD_ACTIVE_NOTE'; payload: string }
  | { type: 'REMOVE_ACTIVE_NOTE'; payload: string }
  | { type: 'SET_AUDIO_CONTEXT'; payload: AudioContext };

export interface PianoKey {
  key: string;
  name: string;
  frequency: number;
  type: 'white' | 'black';
  octave: number;
}
