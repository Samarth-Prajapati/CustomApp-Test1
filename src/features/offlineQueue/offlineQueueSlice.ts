import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { syncDeliveryStatus, syncLocationUpdate } from '@/services/syncApi';

export interface PendingAction {
  id: string;
  type: 'DELIVERY_STATUS' | 'LOCATION';
  payload: Record<string, unknown>;
  queuedAt: string;
  retries: number;
}

interface OfflineQueueState {
  queue: PendingAction[];
  isSyncing: boolean;
  lastSyncedAt: string | null;
  syncError: string | null;
}

const MAX_RETRIES = 3;

const initialState: OfflineQueueState = {
  queue: [],
  isSyncing: false,
  lastSyncedAt: null,
  syncError: null,
};

export const syncQueue = createAsyncThunk(
  'offlineQueue/sync',
  async (_, { getState, dispatch }) => {
    const state = getState() as { offlineQueue: OfflineQueueState };
    const { queue } = state.offlineQueue;

    if (queue.length === 0) return;

    const abortController = new AbortController();

    for (const item of [...queue]) {
      try {
        if (item.type === 'DELIVERY_STATUS') {
          const { orderId, status, updatedAt } = item.payload as {
            orderId: string;
            status: string;
            updatedAt: string;
          };
          await syncDeliveryStatus(orderId, status, updatedAt, abortController.signal);
        } else if (item.type === 'LOCATION') {
          const { lat, lng, timestamp } = item.payload as {
            lat: number;
            lng: number;
            timestamp: string;
          };
          await syncLocationUpdate(lat, lng, timestamp, abortController.signal);
        }
        dispatch(dequeue(item.id));
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') break;

        if (item.retries >= MAX_RETRIES - 1) {
          console.warn('[offlineQueue] Max retries reached, dropping item', item.id);
          dispatch(dequeue(item.id));
        } else {
          dispatch(incrementRetry(item.id));
        }
      }
    }
  },
);

export const offlineQueueSlice = createSlice({
  name: 'offlineQueue',
  initialState,
  reducers: {
    enqueue(state, action: PayloadAction<Omit<PendingAction, 'retries'>>) {
      state.queue.push({ ...action.payload, retries: 0 });
    },
    dequeue(state, action: PayloadAction<string>) {
      state.queue = state.queue.filter((item) => item.id !== action.payload);
    },
    incrementRetry(state, action: PayloadAction<string>) {
      const item = state.queue.find((i) => i.id === action.payload);
      if (item) item.retries += 1;
    },
    clearQueue(state) {
      state.queue = [];
    },
    setSyncing(state, action: PayloadAction<boolean>) {
      state.isSyncing = action.payload;
    },
    setSyncError(state, action: PayloadAction<string | null>) {
      state.syncError = action.payload;
    },
    setLastSynced(state, action: PayloadAction<string>) {
      state.lastSyncedAt = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(syncQueue.pending, (state) => {
        state.isSyncing = true;
        state.syncError = null;
      })
      .addCase(syncQueue.fulfilled, (state) => {
        state.isSyncing = false;
        state.lastSyncedAt = new Date().toISOString();
      })
      .addCase(syncQueue.rejected, (state, action) => {
        state.isSyncing = false;
        state.syncError = action.error.message ?? 'Sync failed';
      });
  },
});

export const {
  enqueue,
  dequeue,
  incrementRetry,
  clearQueue,
  setSyncing,
  setSyncError,
  setLastSynced,
} = offlineQueueSlice.actions;

export default offlineQueueSlice.reducer;
