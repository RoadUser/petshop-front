import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface SnackbarMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface SnackbarState {
  queue: SnackbarMessage[];
}

const initialState: SnackbarState = { queue: [] };

const snackbarSlice = createSlice({
  name: 'snackbar',
  initialState,
  reducers: {
    enqueue(state, action: PayloadAction<Omit<SnackbarMessage, 'id'>>) {
      const id = Math.random().toString(36).slice(2);
      state.queue.push({ id, ...action.payload });
    },
    dequeue(state) {
      state.queue.shift();
    },
    remove(state, action: PayloadAction<string>) {
      state.queue = state.queue.filter(q => q.id !== action.payload);
    }
  }
});

export const { enqueue, dequeue, remove } = snackbarSlice.actions;
export default snackbarSlice.reducer;
