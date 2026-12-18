import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type OrderStatus = 'assigned' | 'pickup_confirmed' | 'en_route' | 'delivered';

export interface LocationPoint {
  address: string;
  lat: number;
  lng: number;
}

export interface Order {
  id: string;
  restaurantName: string;
  customerName: string;
  customerArea: string;
  pickup: LocationPoint;
  dropoff: LocationPoint;
  status: OrderStatus;
  estimatedEarnings: number;
  distanceKm: number;
  items: string[];
}

interface OrdersState {
  assigned: Order[];
}

const MOCK_ORDERS: Order[] = [
  {
    id: 'ORD-4821',
    restaurantName: 'Spice Garden',
    customerName: 'Priya Sharma',
    customerArea: 'Viman Nagar',
    pickup: {
      address: 'Shop 12, North Main Rd, Koregaon Park, Pune 411001',
      lat: 18.5362,
      lng: 73.8938,
    },
    dropoff: {
      address: 'Flat 304, Lunkad Gold Coast, Viman Nagar, Pune 411014',
      lat: 18.5679,
      lng: 73.9143,
    },
    status: 'assigned',
    estimatedEarnings: 42,
    distanceKm: 3.8,
    items: ['Paneer Tikka Masala', 'Dal Makhani', '2x Naan'],
  },
  {
    id: 'ORD-4822',
    restaurantName: 'Bun Maska Café',
    customerName: 'Rahul Desai',
    customerArea: 'Kharadi',
    pickup: {
      address: '7 FC Road, Deccan Gymkhana, Pune 411004',
      lat: 18.5176,
      lng: 73.8407,
    },
    dropoff: {
      address: 'B-12 World Trade Centre, Kharadi, Pune 411014',
      lat: 18.5519,
      lng: 73.9433,
    },
    status: 'pickup_confirmed',
    estimatedEarnings: 55,
    distanceKm: 6.2,
    items: ['Bun Maska x3', 'Chai x2', 'Mawa Cake'],
  },
];

const initialState: OrdersState = {
  assigned: MOCK_ORDERS,
};

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    updateStatus(state, action: PayloadAction<{ orderId: string; status: OrderStatus }>) {
      const order = state.assigned.find((o) => o.id === action.payload.orderId);
      if (order) order.status = action.payload.status;
    },
    assignOrder(state, action: PayloadAction<Order>) {
      state.assigned.unshift(action.payload);
    },
  },
});

export const { updateStatus, assignOrder } = ordersSlice.actions;
export default ordersSlice.reducer;
