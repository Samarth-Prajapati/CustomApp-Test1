import type { OrderStatus } from '@/features/customerOrders/customerOrdersSlice';

export interface OrderStatusResponse {
  orderId: string;
  status: OrderStatus;
  updatedAt: string;
}

export async function fetchOrderStatus(orderId: string): Promise<OrderStatusResponse> {
  const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}/status`);
  if (!res.ok) throw new Error(`fetchOrderStatus failed: ${res.status}`);
  return res.json() as Promise<OrderStatusResponse>;
}

// Simulates WebSocket order-status pushes — swap body for real WSS when backend is wired (US-028).
const STATUS_SCHEDULE: Array<{ status: OrderStatusResponse['status']; delayMs: number }> = [
  { status: 'confirmed',        delayMs:  8_000 },
  { status: 'preparing',        delayMs: 15_000 },
  { status: 'out_for_delivery', delayMs: 25_000 },
  { status: 'delivered',        delayMs: 40_000 },
];

export function subscribeOrderUpdates(
  orderId: string,
  callback: (update: OrderStatusResponse) => void,
): () => void {
  const handles = STATUS_SCHEDULE.map(({ status, delayMs }) =>
    setTimeout(() => {
      callback({ orderId, status, updatedAt: new Date().toISOString() });
    }, delayMs),
  );
  return () => handles.forEach(clearTimeout);
}
