import { AppState, AppAction } from './types';

export const initialState: AppState = {
  volume: 0.5,
  isMuted: false,
  playbackSpeed: 1,
  recording: {
    isRecording: false,
    isPlaying: false,
    notes: [],
    startTime: 0
  },
  activeNotes: [],
  audioContext: null
};

export function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_VOLUME':
      return {
        ...state,
        volume: action.payload,
        isMuted: action.payload === 0 ? true : state.isMuted
      };

    case 'TOGGLE_MUTE':
      return {
        ...state,
        isMuted: !state.isMuted
      };

    case 'START_RECORDING':
      return {
        ...state,
        recording: {
          ...state.recording,
          isRecording: true,
          notes: [],
          startTime: Date.now()
        }
      };

    case 'STOP_RECORDING':
      return {
        ...state,
        recording: {
          ...state.recording,
          isRecording: false
        }
      };

    case 'ADD_NOTE':
      if (state.recording.isRecording) {
        return {
          ...state,
          recording: {
            ...state.recording,
            notes: [...state.recording.notes, action.payload]
          }
        };
      }
      return state;

    case 'START_PLAYBACK':
      return {
        ...state,
        recording: {
          ...state.recording,
          isPlaying: true
        }
      };

    case 'STOP_PLAYBACK':
      return {
        ...state,
        recording: {
          ...state.recording,
          isPlaying: false
        },
        activeNotes: []
      };

    case 'CLEAR_RECORDING':
      return {
        ...state,
        recording: {
          ...state.recording,
          notes: []
        }
      };

    case 'SET_PLAYBACK_SPEED':
      return {
        ...state,
        playbackSpeed: action.payload
      };

    case 'ADD_ACTIVE_NOTE':
      if (!state.activeNotes.includes(action.payload)) {
        return {
          ...state,
          activeNotes: [...state.activeNotes, action.payload]
        };
      }
      return state;

    case 'REMOVE_ACTIVE_NOTE':
      return {
        ...state,
        activeNotes: state.activeNotes.filter(note => note !== action.payload)
      };

    case 'SET_AUDIO_CONTEXT':
      return {
        ...state,
        audioContext: action.payload
      };

    default:
      return state;
  }
}
