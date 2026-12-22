import { useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { setRiderPosition } from '@/features/riderLocation/riderLocationSlice';
import { enqueue } from '@/features/offlineQueue/offlineQueueSlice';
import { postRiderLocation, subscribeRiderLocation } from '@/services/riderLocationApi';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';

export function useRiderLocationBroadcast(orderId: string) {
  const dispatch = useAppDispatch();
  const { isOnline } = useNetworkStatus();
  const order = useAppSelector((s) => s.orders.assigned.find((o) => o.id === orderId));
  const isOnlineRef = useRef(isOnline);

  useEffect(() => {
    isOnlineRef.current = isOnline;
  }, [isOnline]);

  const isActive = order != null && order.status !== 'delivered';

  useEffect(() => {
    if (!isActive) return;

    function handleFix(lat: number, lng: number) {
      const updatedAt = new Date().toISOString();
      dispatch(setRiderPosition({ orderId, lat, lng, updatedAt }));

      if (isOnlineRef.current) {
        postRiderLocation(orderId, lat, lng).catch(() => {});
      } else {
        dispatch(
          enqueue({
            id: `loc-${Date.now()}`,
            type: 'LOCATION',
            payload: { lat, lng, timestamp: updatedAt },
            queuedAt: updatedAt,
          }),
        );
      }
    }

    // Prefer real GPS; fall back to simulation when unavailable or denied
    if ('geolocation' in navigator) {
      let watchId: number | null = null;
      let simUnsub: (() => void) | null = null;

      const geoTimeout = setTimeout(() => {
        // If geolocation hasn't responded in 3 s, start simulation
        if (watchId === null) {
          simUnsub = subscribeRiderLocation(orderId, handleFix);
        }
      }, 3000);

      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          clearTimeout(geoTimeout);
          if (simUnsub) {
            simUnsub();
            simUnsub = null;
          }
          handleFix(pos.coords.latitude, pos.coords.longitude);
        },
        () => {
          clearTimeout(geoTimeout);
          if (!simUnsub) simUnsub = subscribeRiderLocation(orderId, handleFix);
        },
        { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 },
      );

      return () => {
        clearTimeout(geoTimeout);
        navigator.geolocation.clearWatch(watchId!);
        simUnsub?.();
      };
    } else {
      const unsub = subscribeRiderLocation(orderId, handleFix);
      return unsub;
    }
  }, [orderId, isActive, dispatch]);

  return { isActive };
}
