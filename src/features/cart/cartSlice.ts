import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface CartItem { petId: number; name: string; price: number; quantity: number; imageURI?: string | null; }

interface CartState { items: CartItem[] }

const initialState: CartState = { items: [] };

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem(state, action: PayloadAction<CartItem>) {
      const idx = state.items.findIndex(i => i.petId === action.payload.petId);
      if (idx >= 0) state.items[idx].quantity += action.payload.quantity; else state.items.push(action.payload);
    },
    removeItem(state, action: PayloadAction<number>) {
      state.items = state.items.filter(i => i.petId !== action.payload);
    },
    updateQuantity(state, action: PayloadAction<{ petId: number; quantity: number }>) {
      const it = state.items.find(i => i.petId === action.payload.petId);
      if (it) it.quantity = action.payload.quantity;
    },
    clear(state) { state.items = []; }
  }
});

export const { addItem, removeItem, updateQuantity, clear } = cartSlice.actions;
export default cartSlice.reducer;
