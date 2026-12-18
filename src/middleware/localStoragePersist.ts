import type { Middleware } from '@reduxjs/toolkit';
import type { PendingAction } from '@/features/offlineQueue/offlineQueueSlice';

const STORAGE_KEY = 'qp_offline_queue';

// Typed loosely to avoid a circular dependency with store.ts (which derives RootState).
// We only access offlineQueue.queue at runtime, cast to unknown first.
export const localStoragePersist: Middleware = (store) => (next) => (action) => {
  const result = next(action);
  try {
    const state = store.getState() as { offlineQueue?: { queue: PendingAction[] } };
    const queue = state.offlineQueue?.queue;
    if (queue !== undefined) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(queue));
    }
  } catch {
    // localStorage unavailable — silently skip
  }
  return result;
};

export function loadPersistedQueue(): PendingAction[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as PendingAction[];
  } catch {
    return [];
  }
}
