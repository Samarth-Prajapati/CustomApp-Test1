import type { PrepStatus, RestaurantPaymentStatus } from '@/features/restaurantOrders/restaurantOrdersSlice';

export async function patchPrepStatus(orderId: string, status: PrepStatus): Promise<void> {
  const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}/prep-status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error(`patchPrepStatus failed: ${res.status}`);
}

export async function patchPaymentStatus(orderId: string, status: RestaurantPaymentStatus): Promise<void> {
  const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}/payment-status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error(`patchPaymentStatus failed: ${res.status}`);
}

export async function postCancelOrder(orderId: string, reason?: string): Promise<void> {
  const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}/cancel`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason }),
  });
  if (!res.ok) throw new Error(`postCancelOrder failed: ${res.status}`);
}
