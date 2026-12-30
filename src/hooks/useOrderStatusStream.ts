import { useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { updateOrderStatus } from '@/features/customerOrders/customerOrdersSlice';
import { subscribeOrderUpdates } from '@/services/trackingApi';
import { useNotifications } from '@/hooks/useNotifications';
import type { OrderStatus } from '@/features/customerOrders/customerOrdersSlice';

const STATUS_SEQUENCE: OrderStatus[] = [
  'placed',
  'confirmed',
  'preparing',
  'out_for_delivery',
  'delivered',
];

const STATUS_NOTIF_BODY: Record<OrderStatus, string> = {
  placed:           'Your order has been placed successfully.',
  confirmed:        'The restaurant confirmed your order!',
  preparing:        'Your food is being prepared.',
  out_for_delivery: 'Your order is on the way!',
  delivered:        'Your order has been delivered. Enjoy!',
};

export function useOrderStatusStream(orderId: string) {
  const dispatch = useAppDispatch();
  const { notify } = useNotifications();

  const currentStatus = useAppSelector((s) =>
    s.customerOrders.orders.find((o) => o.id === orderId)?.status,
  );
  // Ref so the callback always reads the latest status without re-creating the subscription.
  const currentStatusRef = useRef(currentStatus);
  currentStatusRef.current = currentStatus;

  useEffect(() => {
    if (!orderId) return;

    const unsub = subscribeOrderUpdates(orderId, (update) => {
      const currentIdx = STATUS_SEQUENCE.indexOf(currentStatusRef.current ?? 'placed');
      const incomingIdx = STATUS_SEQUENCE.indexOf(update.status);
      if (incomingIdx <= currentIdx) return;
      dispatch(updateOrderStatus({ orderId, status: update.status }));
      notify('QuickPlate', STATUS_NOTIF_BODY[update.status], {
        orderId,
        orderStatus: update.status,
      });
    });

    return unsub;
  }, [orderId, dispatch, notify]);
}
