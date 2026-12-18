import { useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { syncQueue } from '@/features/offlineQueue/offlineQueueSlice';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';

export function useOfflineSync() {
  const dispatch = useAppDispatch();
  const { isOnline } = useNetworkStatus();
  const queueLength = useAppSelector((s) => s.offlineQueue.queue.length);
  const isSyncing = useAppSelector((s) => s.offlineQueue.isSyncing);
  const wasOnlineRef = useRef(isOnline);

  // Sync on mount if online with pending items
  useEffect(() => {
    if (isOnline && queueLength > 0 && !isSyncing) {
      dispatch(syncQueue());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync when connectivity is restored (false → true transition)
  useEffect(() => {
    const wasOnline = wasOnlineRef.current;
    wasOnlineRef.current = isOnline;

    if (!wasOnline && isOnline && queueLength > 0 && !isSyncing) {
      dispatch(syncQueue());
    }
  }, [isOnline, queueLength, isSyncing, dispatch]);

  return { isOnline, queueLength, isSyncing };
}
