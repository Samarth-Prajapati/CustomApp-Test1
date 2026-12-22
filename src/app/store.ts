import { configureStore } from '@reduxjs/toolkit';
import appModeReducer from '@/features/appMode/appModeSlice';
import restaurantsReducer from '@/features/restaurants/restaurantsSlice';
import supportReducer from '@/features/support/supportSlice';
import offlineQueueReducer from '@/features/offlineQueue/offlineQueueSlice';
import ordersReducer from '@/features/orders/ordersSlice';
import cartReducer from '@/features/cart/cartSlice';
import customerOrdersReducer from '@/features/customerOrders/customerOrdersSlice';
import notificationsReducer from '@/features/notifications/notificationsSlice';
import restaurantOrdersReducer from '@/features/restaurantOrders/restaurantOrdersSlice';
import customerRestaurantsReducer from '@/features/customerRestaurants/customerRestaurantsSlice';
import riderLocationReducer from '@/features/riderLocation/riderLocationSlice';
import { localStoragePersist, loadPersistedQueue } from '@/middleware/localStoragePersist';

export const store = configureStore({
  reducer: {
    appMode: appModeReducer,
    restaurants: restaurantsReducer,
    support: supportReducer,
    offlineQueue: offlineQueueReducer,
    orders: ordersReducer,
    cart: cartReducer,
    customerOrders: customerOrdersReducer,
    notifications: notificationsReducer,
    restaurantOrders: restaurantOrdersReducer,
    customerRestaurants: customerRestaurantsReducer,
    riderLocation: riderLocationReducer,
  },
  preloadedState: {
    offlineQueue: {
      queue: loadPersistedQueue(),
      isSyncing: false,
      lastSyncedAt: null,
      syncError: null,
    },
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(localStoragePersist),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
