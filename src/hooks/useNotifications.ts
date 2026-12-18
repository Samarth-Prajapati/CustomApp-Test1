import { useCallback } from 'react';
import { useAppDispatch } from '@/hooks/redux';
import { addNotification } from '@/features/notifications/notificationsSlice';
import type { OrderStatus } from '@/features/customerOrders/customerOrdersSlice';

interface NotifyPayload {
  orderId?: string;
  orderStatus?: OrderStatus;
}

export function useNotifications() {
  const dispatch = useAppDispatch();

  const notify = useCallback(
    (title: string, body: string, payload?: NotifyPayload) => {
      dispatch(addNotification({ title, body, ...payload }));
      if (!('Notification' in window)) return;
      if (Notification.permission === 'granted') {
        new Notification(title, { body, icon: '/favicon.ico' });
      }
    },
    [dispatch],
  );

  const requestPermission = useCallback(async () => {
    if (!('Notification' in window)) return;
    if (Notification.permission === 'default') {
      await Notification.requestPermission();
    }
  }, []);

  return { notify, requestPermission };
}
