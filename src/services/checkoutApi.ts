import type { CartState } from '@/features/cart/cartSlice';
import type { PaymentMethod } from '@/features/customerOrders/customerOrdersSlice';

export interface PlacedOrderResponse {
  orderId: string;
  status: string;
  paymentStatus: string;
}

export async function placeOrder(
  cart: Pick<CartState, 'restaurantId' | 'restaurantName' | 'items' | 'deliveryFee'>,
  paymentMethod: PaymentMethod,
): Promise<PlacedOrderResponse> {
  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cart, paymentMethod }),
  });
  if (!res.ok) throw new Error(`placeOrder failed: ${res.status}`);
  return res.json() as Promise<PlacedOrderResponse>;
}

export async function initiateUpiPayment(
  orderId: string,
  upiId: string,
  amount: number,
): Promise<{ transactionRef: string; status: 'pending' | 'success' | 'failed' }> {
  const res = await fetch('/api/payments/upi/initiate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderId, upiId, amount }),
  });
  if (!res.ok) throw new Error(`initiateUpiPayment failed: ${res.status}`);
  return res.json();
}

export async function processCardPayment(
  orderId: string,
  amount: number,
): Promise<{ transactionRef: string; status: 'success' | 'failed' }> {
  // Card fields go directly to gateway (tokenized) — only orderId and amount flow through our API
  const res = await fetch('/api/payments/card/charge', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderId, amount }),
  });
  if (!res.ok) throw new Error(`processCardPayment failed: ${res.status}`);
  return res.json();
}

export async function confirmCodOrder(orderId: string): Promise<void> {
  const res = await fetch('/api/payments/cod/confirm', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderId }),
  });
  if (!res.ok) throw new Error(`confirmCodOrder failed: ${res.status}`);
}

