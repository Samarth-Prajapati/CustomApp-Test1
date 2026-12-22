import { useEffect } from 'react';
import { useAppDispatch } from '@/hooks/redux';
import { setRiderPosition } from '@/features/riderLocation/riderLocationSlice';
import { subscribeRiderLocation } from '@/services/riderLocationApi';

export function useRiderLocationStream(orderId: string) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const unsub = subscribeRiderLocation(orderId, (lat, lng) => {
      dispatch(setRiderPosition({ orderId, lat, lng, updatedAt: new Date().toISOString() }));
    });
    return unsub;
  }, [orderId, dispatch]);
}
