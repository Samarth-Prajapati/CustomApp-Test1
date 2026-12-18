import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CartItem } from '@/features/cart/cartSlice';

export type PaymentMethod = 'upi' | 'card' | 'cod';
export type PaymentStatus = 'paid' | 'pending_cod' | 'failed';
export type OrderStatus = 'placed' | 'confirmed' | 'preparing' | 'out_for_delivery' | 'delivered';

export interface CustomerOrder {
  id: string;
  restaurantId: string;
  restaurantName: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  placedAt: string;
}

interface CustomerOrdersState {
  orders: CustomerOrder[];
}

const initialState: CustomerOrdersState = {
  orders: [],
};

const customerOrdersSlice = createSlice({
  name: 'customerOrders',
  initialState,
  reducers: {
    addOrder(state, action: PayloadAction<CustomerOrder>) {
      state.orders.unshift(action.payload);
    },
    updateOrderStatus(
      state,
      action: PayloadAction<{ orderId: string; status: OrderStatus }>,
    ) {
      const order = state.orders.find((o) => o.id === action.payload.orderId);
      if (order) order.status = action.payload.status;
    },
  },
});

export const { addOrder, updateOrderStatus } = customerOrdersSlice.actions;
export default customerOrdersSlice.reducer;
