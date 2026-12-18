import type { Order, OrderStatus } from '@/features/orders/ordersSlice';

export async function fetchAssignedOrders(riderId: string): Promise<Order[]> {
  const res = await fetch(`/api/orders/assigned?riderId=${encodeURIComponent(riderId)}`);
  if (!res.ok) throw new Error(`fetchAssignedOrders failed: ${res.status}`);
  return res.json() as Promise<Order[]>;
}

export async function fetchOrderById(orderId: string): Promise<Order> {
  const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`);
  if (!res.ok) throw new Error(`fetchOrderById failed: ${res.status}`);
  return res.json() as Promise<Order>;
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error(`updateOrderStatus failed: ${res.status}`);
}
