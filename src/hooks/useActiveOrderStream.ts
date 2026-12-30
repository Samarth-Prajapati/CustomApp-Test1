import { useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { updateOrderStatus } from '@/features/customerOrders/customerOrdersSlice';
import { setRiderPosition } from '@/features/riderLocation/riderLocationSlice';
import { subscribeOrderUpdates } from '@/services/trackingApi';
import { subscribeRiderLocation } from '@/services/riderLocationApi';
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

export function useActiveOrderStream() {
  const dispatch = useAppDispatch();
  const { notify } = useNotifications();

  const activeOrder = useAppSelector((s) =>
    s.customerOrders.orders.find((o) => o.status !== 'delivered'),
  );

  const orderId = activeOrder?.id;
  const orderStatus = activeOrder?.status;

  // Keep status ref current so the callback doesn't stale-close over it.
  const currentStatusRef = useRef(orderStatus);
  currentStatusRef.current = orderStatus;

  // Order status subscription — restarts only when orderId changes.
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

  // Rider location subscription — only while the order is out for delivery.
  useEffect(() => {
    if (!orderId || orderStatus !== 'out_for_delivery') return;

    const unsub = subscribeRiderLocation(orderId, (lat, lng) => {
      dispatch(setRiderPosition({ orderId, lat, lng, updatedAt: new Date().toISOString() }));
    });

    return unsub;
  }, [orderId, orderStatus, dispatch]);
}
