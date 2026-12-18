import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { fetchRestaurants, updateRestaurantCommission } from '@/services/restaurantsApi';

export interface Restaurant {
  id: string;
  name: string;
  cuisineType: string;
  commissionRate: number;
  isActive: boolean;
}

interface RestaurantsState {
  list: Restaurant[];
  loading: boolean;
  error: string | null;
  updateError: string | null;
}

const mockRestaurants: Restaurant[] = [
  { id: '1', name: 'Spice Garden', cuisineType: 'North Indian', commissionRate: 18, isActive: true },
  { id: '2', name: 'Dosa Palace', cuisineType: 'South Indian', commissionRate: 22, isActive: true },
  { id: '3', name: 'Burger Barn', cuisineType: 'Fast Food', commissionRate: 25, isActive: true },
  { id: '4', name: 'Wok & Roll', cuisineType: 'Chinese', commissionRate: 20, isActive: false },
  { id: '5', name: 'Saffron Delight', cuisineType: 'North Indian', commissionRate: 15, isActive: true },
];

const initialState: RestaurantsState = {
  list: mockRestaurants,
  loading: false,
  error: null,
  updateError: null,
};

export const loadRestaurants = createAsyncThunk('restaurants/load', async () => {
  return fetchRestaurants();
});

export const patchCommissionRate = createAsyncThunk(
  'restaurants/patchCommission',
  async ({ id, rate }: { id: string; rate: number }, { rejectWithValue }) => {
    try {
      return await updateRestaurantCommission(id, rate);
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to update commission rate');
    }
  },
);

export const restaurantsSlice = createSlice({
  name: 'restaurants',
  initialState,
  reducers: {
    setRestaurants(state, action: PayloadAction<Restaurant[]>) {
      state.list = action.payload;
    },
    updateCommissionRate(state, action: PayloadAction<{ id: string; rate: number }>) {
      const r = state.list.find((x) => x.id === action.payload.id);
      if (r) r.commissionRate = action.payload.rate;
    },
    clearUpdateError(state) {
      state.updateError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadRestaurants.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadRestaurants.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(loadRestaurants.rejected, (state) => {
        state.loading = false;
      })
      .addCase(patchCommissionRate.fulfilled, (state, action) => {
        const idx = state.list.findIndex((x) => x.id === action.payload.id);
        if (idx !== -1) state.list[idx] = action.payload;
        state.updateError = null;
      })
      .addCase(patchCommissionRate.rejected, (state, action) => {
        state.updateError = action.payload as string;
      });
  },
});

export const { setRestaurants, updateCommissionRate, clearUpdateError } = restaurantsSlice.actions;
export default restaurantsSlice.reducer;
