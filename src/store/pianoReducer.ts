import type { Note } from '../composables/useAudio';

export interface PianoState {
  isRecording: boolean;
  isPlaying: boolean;
  recordedNotes: Note[];
  activeNotes: Set<number>;
  playbackSpeed: number;
  currentTime: number;
}

const initialState: PianoState = {
  isRecording: false,
  isPlaying: false,
  recordedNotes: [],
  activeNotes: new Set(),
  playbackSpeed: 1.0,
  currentTime: 0
};

export type PianoAction =
  | { type: 'START_RECORDING' }
  | { type: 'STOP_RECORDING' }
  | { type: 'ADD_RECORDED_NOTE'; payload: Note }
  | { type: 'CLEAR_RECORDED_NOTES' }
  | { type: 'TOGGLE_PLAYBACK'; payload: boolean }
  | { type: 'SET_PLAYBACK_SPEED'; payload: number }
  | { type: 'ADD_ACTIVE_NOTE'; payload: number }
  | { type: 'REMOVE_ACTIVE_NOTE'; payload: number }
  | { type: 'CLEAR_ACTIVE_NOTES' }
  | { type: 'SET_CURRENT_TIME'; payload: number };

export const pianoReducer = (state: PianoState, action: PianoAction): PianoState => {
  switch (action.type) {
    case 'START_RECORDING':
      return {
        ...state,
        isRecording: true,
        recordedNotes: [],
        currentTime: performance.now()
      };

    case 'STOP_RECORDING':
      return {
        ...state,
        isRecording: false
      };

    case 'ADD_RECORDED_NOTE':
      return {
        ...state,
        recordedNotes: [...state.recordedNotes, action.payload]
      };

    case 'CLEAR_RECORDED_NOTES':
      return {
        ...state,
        recordedNotes: []
      };

    case 'TOGGLE_PLAYBACK':
      return {
        ...state,
        isPlaying: action.payload
      };

    case 'SET_PLAYBACK_SPEED':
      return {
        ...state,
        playbackSpeed: action.payload
      };

    case 'ADD_ACTIVE_NOTE':
      const newActiveNotesAdd = new Set(state.activeNotes);
      newActiveNotesAdd.add(action.payload);
      return {
        ...state,
        activeNotes: newActiveNotesAdd
      };

    case 'REMOVE_ACTIVE_NOTE':
      const newActiveNotesRemove = new Set(state.activeNotes);
      newActiveNotesRemove.delete(action.payload);
      return {
        ...state,
        activeNotes: newActiveNotesRemove
      };

    case 'CLEAR_ACTIVE_NOTES':
      return {
        ...state,
        activeNotes: new Set()
      };

    case 'SET_CURRENT_TIME':
      return {
        ...state,
        currentTime: action.payload
      };

    default:
      return state;
  }
};

export { initialState };
export default pianoReducer;
