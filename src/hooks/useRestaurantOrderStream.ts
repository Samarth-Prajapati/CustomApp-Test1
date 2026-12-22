import { useEffect } from 'react';
import { useAppDispatch } from '@/hooks/redux';
import { addOrder } from '@/features/restaurantOrders/restaurantOrdersSlice';
import { subscribeToNewOrders } from '@/services/restaurantOrdersApi';
import { useNotifications } from '@/hooks/useNotifications';
import type { RestaurantOrder } from '@/features/restaurantOrders/restaurantOrdersSlice';

export function useRestaurantOrderStream() {
  const dispatch = useAppDispatch();
  const { notify } = useNotifications();

  useEffect(() => {
    function handleIncoming(order: RestaurantOrder) {
      dispatch(addOrder(order));
      notify(
        `New order from ${order.customerName}`,
        `${order.id} · ${order.items.map((i) => i.name).join(', ')} · ₹${order.total}`,
        { orderId: order.id },
      );
    }

    const unsubscribe = subscribeToNewOrders(handleIncoming);
    return unsubscribe;
  }, [dispatch, notify]);
}
