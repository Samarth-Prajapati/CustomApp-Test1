import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface RiderPosition {
  lat: number;
  lng: number;
  updatedAt: string;
}

interface RiderLocationState {
  positions: Record<string, RiderPosition>;
}

const initialState: RiderLocationState = {
  positions: {},
};

const riderLocationSlice = createSlice({
  name: 'riderLocation',
  initialState,
  reducers: {
    setRiderPosition(
      state,
      action: PayloadAction<{ orderId: string; lat: number; lng: number; updatedAt: string }>,
    ) {
      const { orderId, lat, lng, updatedAt } = action.payload;
      state.positions[orderId] = { lat, lng, updatedAt };
    },
  },
});

export const { setRiderPosition } = riderLocationSlice.actions;
export default riderLocationSlice.reducer;
