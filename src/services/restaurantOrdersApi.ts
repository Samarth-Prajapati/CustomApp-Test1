import type {
  PrepStatus,
  RestaurantPaymentStatus,
  RestaurantOrder,
} from '@/features/restaurantOrders/restaurantOrdersSlice';

const SYNTHETIC_ORDERS: Omit<RestaurantOrder, 'id' | 'placedAt' | 'isNew'>[] = [
  {
    customerName: 'Deepika Joshi',
    customerPhone: '+91 98300 55566',
    items: [
      { name: 'Butter Chicken', quantity: 1, price: 260 },
      { name: 'Garlic Naan', quantity: 2, price: 50 },
    ],
    total: 390,
    deliveryFee: 30,
    paymentMethod: 'upi',
    paymentStatus: 'paid',
    prepStatus: 'received',
    orderStatus: 'active',
  },
  {
    customerName: 'Amit Verma',
    customerPhone: '+91 70012 34567',
    items: [
      { name: 'Veg Pulao', quantity: 1, price: 160 },
      { name: 'Mango Lassi', quantity: 1, price: 80 },
    ],
    total: 265,
    deliveryFee: 25,
    paymentMethod: 'cod',
    paymentStatus: 'pending_cod',
    prepStatus: 'received',
    orderStatus: 'active',
  },
  {
    customerName: 'Sneha Patil',
    customerPhone: '+91 99881 22334',
    items: [
      { name: 'Paneer Butter Masala', quantity: 1, price: 230 },
      { name: 'Jeera Rice', quantity: 1, price: 120 },
      { name: 'Gulab Jamun', quantity: 2, price: 40 },
    ],
    total: 460,
    deliveryFee: 30,
    paymentMethod: 'card',
    paymentStatus: 'paid',
    prepStatus: 'received',
    orderStatus: 'active',
  },
  {
    customerName: 'Rajan Mehta',
    customerPhone: '+91 91122 44556',
    items: [
      { name: 'Masala Chai', quantity: 2, price: 30 },
      { name: 'Samosa', quantity: 4, price: 20 },
    ],
    total: 140,
    deliveryFee: 20,
    paymentMethod: 'upi',
    paymentStatus: 'paid',
    prepStatus: 'received',
    orderStatus: 'active',
  },
];

let syntheticIndex = 0;
let orderCounter = 5103;

export function subscribeToNewOrders(onOrder: (order: RestaurantOrder) => void): () => void {
  const id = setInterval(() => {
    const base = SYNTHETIC_ORDERS[syntheticIndex % SYNTHETIC_ORDERS.length];
    syntheticIndex++;
    const order: RestaurantOrder = {
      ...base,
      id: `ORD-${orderCounter++}`,
      placedAt: new Date().toISOString(),
      isNew: true,
    };
    onOrder(order);
  }, 20000);

  return () => clearInterval(id);
}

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
