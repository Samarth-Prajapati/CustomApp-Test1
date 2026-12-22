import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type PrepStatus = 'received' | 'preparing' | 'ready_for_pickup';
export type RestaurantPaymentMethod = 'upi' | 'card' | 'cod';
export type RestaurantPaymentStatus =
  | 'paid'
  | 'pending_cod'
  | 'refund_requested'
  | 'refund_processing'
  | 'refunded';

export interface RestaurantOrderItem {
  name: string;
  quantity: number;
  price: number;
}

export interface RestaurantOrder {
  id: string;
  customerName: string;
  customerPhone: string;
  items: RestaurantOrderItem[];
  total: number;
  deliveryFee: number;
  paymentMethod: RestaurantPaymentMethod;
  paymentStatus: RestaurantPaymentStatus;
  prepStatus: PrepStatus;
  placedAt: string;
  orderStatus: 'active' | 'canceled';
  canceledAt?: string;
  cancelReason?: string;
  isNew?: boolean;
}

interface RestaurantOrdersState {
  orders: RestaurantOrder[];
}

const mockOrders: RestaurantOrder[] = [
  {
    id: 'ORD-5101',
    customerName: 'Priya Sharma',
    customerPhone: '+91 98201 12345',
    items: [
      { name: 'Paneer Tikka Masala', quantity: 1, price: 240 },
      { name: 'Dal Makhani', quantity: 1, price: 180 },
      { name: 'Naan', quantity: 2, price: 40 },
    ],
    total: 530,
    deliveryFee: 30,
    paymentMethod: 'upi',
    paymentStatus: 'paid',
    prepStatus: 'received',
    placedAt: new Date(Date.now() - 3 * 60 * 1000).toISOString(),
    orderStatus: 'active',
  },
  {
    id: 'ORD-5102',
    customerName: 'Rahul Desai',
    customerPhone: '+91 90000 67890',
    items: [
      { name: 'Chicken Biryani', quantity: 2, price: 220 },
      { name: 'Raita', quantity: 1, price: 60 },
    ],
    total: 530,
    deliveryFee: 30,
    paymentMethod: 'cod',
    paymentStatus: 'pending_cod',
    prepStatus: 'received',
    placedAt: new Date(Date.now() - 1 * 60 * 1000).toISOString(),
    orderStatus: 'active',
  },
  {
    id: 'ORD-5100',
    customerName: 'Anjali Kulkarni',
    customerPhone: '+91 70001 11111',
    items: [
      { name: 'Masala Dosa', quantity: 1, price: 120 },
      { name: 'Filter Coffee', quantity: 2, price: 60 },
    ],
    total: 265,
    deliveryFee: 25,
    paymentMethod: 'card',
    paymentStatus: 'paid',
    prepStatus: 'preparing',
    placedAt: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
    orderStatus: 'active',
  },
  {
    id: 'ORD-5099',
    customerName: 'Suresh Nair',
    customerPhone: '+91 98765 44321',
    items: [
      { name: 'Veg Thali', quantity: 1, price: 180 },
      { name: 'Lassi', quantity: 1, price: 60 },
    ],
    total: 265,
    deliveryFee: 25,
    paymentMethod: 'upi',
    paymentStatus: 'refund_requested',
    prepStatus: 'ready_for_pickup',
    placedAt: new Date(Date.now() - 22 * 60 * 1000).toISOString(),
    orderStatus: 'active',
  },
  {
    id: 'ORD-5098',
    customerName: 'Meena Iyer',
    customerPhone: '+91 94455 23456',
    items: [
      { name: 'Veg Biryani', quantity: 1, price: 200 },
      { name: 'Mango Lassi', quantity: 1, price: 80 },
    ],
    total: 310,
    deliveryFee: 30,
    paymentMethod: 'upi',
    paymentStatus: 'refund_processing',
    prepStatus: 'received',
    placedAt: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
    orderStatus: 'canceled',
    canceledAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    cancelReason: 'Customer requested cancellation via support',
  },
];

const initialState: RestaurantOrdersState = {
  orders: mockOrders,
};

const restaurantOrdersSlice = createSlice({
  name: 'restaurantOrders',
  initialState,
  reducers: {
    updatePrepStatus(
      state,
      action: PayloadAction<{ orderId: string; status: PrepStatus }>,
    ) {
      const order = state.orders.find((o) => o.id === action.payload.orderId);
      if (order) order.prepStatus = action.payload.status;
    },
    updatePaymentStatus(
      state,
      action: PayloadAction<{ orderId: string; status: RestaurantPaymentStatus }>,
    ) {
      const order = state.orders.find((o) => o.id === action.payload.orderId);
      if (order) order.paymentStatus = action.payload.status;
    },
    cancelOrder(
      state,
      action: PayloadAction<{ orderId: string; reason?: string }>,
    ) {
      const order = state.orders.find((o) => o.id === action.payload.orderId);
      if (order) {
        order.orderStatus = 'canceled';
        order.canceledAt = new Date().toISOString();
        order.cancelReason = action.payload.reason;
      }
    },
    addOrder(state, action: PayloadAction<RestaurantOrder>) {
      state.orders.unshift({ ...action.payload, isNew: true });
    },
    markOrderSeen(state, action: PayloadAction<string>) {
      const order = state.orders.find((o) => o.id === action.payload);
      if (order) order.isNew = false;
    },
  },
});

export const { updatePrepStatus, updatePaymentStatus, cancelOrder, addOrder, markOrderSeen } =
  restaurantOrdersSlice.actions;
export default restaurantOrdersSlice.reducer;
