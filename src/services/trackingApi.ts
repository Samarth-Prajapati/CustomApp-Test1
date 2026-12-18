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

// WebSocket stub — returns a no-op unsubscribe. Real WSS wired when backend is configured (US-028).
export function subscribeOrderUpdates(
  _orderId: string,
  _callback: (update: OrderStatusResponse) => void,
): () => void {
  return () => {};
}
