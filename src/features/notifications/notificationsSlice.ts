import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { OrderStatus } from '@/features/customerOrders/customerOrdersSlice';

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  orderId?: string;
  orderStatus?: OrderStatus;
  readAt: string | null;
  createdAt: string;
}

interface NotificationsState {
  notifications: AppNotification[];
}

const initialState: NotificationsState = {
  notifications: [],
};

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    addNotification(
      state,
      action: PayloadAction<Omit<AppNotification, 'id' | 'readAt' | 'createdAt'>>,
    ) {
      state.notifications.unshift({
        ...action.payload,
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        readAt: null,
        createdAt: new Date().toISOString(),
      });
    },
    markRead(state, action: PayloadAction<string>) {
      const n = state.notifications.find((notif) => notif.id === action.payload);
      if (n && !n.readAt) n.readAt = new Date().toISOString();
    },
    markAllRead(state) {
      const now = new Date().toISOString();
      state.notifications.forEach((n) => {
        if (!n.readAt) n.readAt = now;
      });
    },
  },
});

export const { addNotification, markRead, markAllRead } = notificationsSlice.actions;
export default notificationsSlice.reducer;
