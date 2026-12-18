import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type AppMode = 'customer' | 'restaurant' | 'admin' | 'rider';

interface AppModeState {
  mode: AppMode;
}

const initialState: AppModeState = {
  mode: 'customer',
};

export const appModeSlice = createSlice({
  name: 'appMode',
  initialState,
  reducers: {
    setAppMode(state, action: PayloadAction<AppMode>) {
      state.mode = action.payload;
    },
  },
});

export const { setAppMode } = appModeSlice.actions;
export default appModeSlice.reducer;
