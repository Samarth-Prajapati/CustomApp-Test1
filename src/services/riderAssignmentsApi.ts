import type { AppDispatch } from '@/app/store';
import { assignOrder } from '@/features/orders/ordersSlice';
import { addNotification } from '@/features/notifications/notificationsSlice';
import type { Order } from '@/features/orders/ordersSlice';

const INCOMING_ORDER: Order = {
  id: 'ORD-4823',
  restaurantName: 'Café Goodluck',
  customerName: 'Anita Kulkarni',
  customerArea: 'Aundh',
  pickup: {
    address: 'Café Goodluck, Deccan, Pune 411004',
    lat: 18.5204,
    lng: 73.8567,
  },
  dropoff: {
    address: 'Flat 12, Parihar Chowk, Aundh, Pune 411007',
    lat: 18.5579,
    lng: 73.8072,
  },
  status: 'assigned',
  estimatedEarnings: 38,
  distanceKm: 4.1,
  items: ['Omelette x2', 'Toast x4', 'Chai x3'],
};

export function startAssignmentListener(
  dispatch: AppDispatch,
  onAssigned?: (order: Order) => void,
): () => void {
  const timer = setTimeout(() => {
    dispatch(assignOrder(INCOMING_ORDER));
    dispatch(
      addNotification({
        title: 'New delivery assignment',
        body: `Order ${INCOMING_ORDER.id} from ${INCOMING_ORDER.restaurantName} — ₹${INCOMING_ORDER.estimatedEarnings}`,
        orderId: INCOMING_ORDER.id,
      }),
    );
    onAssigned?.(INCOMING_ORDER);
  }, 5000);

  return () => clearTimeout(timer);
}
