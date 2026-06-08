import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AuthState {
  pubKeyHex: string | null;
}

const initialState: AuthState = { pubKeyHex: null };

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setPublicKey(state, action: PayloadAction<string | null>) { state.pubKeyHex = action.payload; }
  }
});

export const { setPublicKey } = authSlice.actions;
export default authSlice.reducer;
