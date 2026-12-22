import { MantineProvider } from '@mantine/core';
import { Routes, Route, Navigate } from 'react-router-dom';
import '@mantine/core/styles.css';
import { theme } from '@/theme';
import { CustomerLayout } from '@/components/layout/CustomerLayout';
import { RestaurantLayout } from '@/components/layout/RestaurantLayout';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { RiderLayout } from '@/components/layout/RiderLayout';
import { CustomerHome } from '@/pages/customer/Home';
import { CustomerSearch } from '@/pages/customer/Search';
import { CustomerOrders } from '@/pages/customer/Orders';
import { CustomerProfile } from '@/pages/customer/Profile';
import { CustomerCheckout } from '@/pages/customer/Checkout';
import { CustomerPayment } from '@/pages/customer/Payment';
import { CustomerOrderConfirmation } from '@/pages/customer/OrderConfirmation';
import { CustomerOrderTracking } from '@/pages/customer/OrderTracking';
import { CustomerRestaurant } from '@/pages/customer/Restaurant';
import { RestaurantOrders } from '@/pages/restaurant/Orders';
import { RestaurantMenu } from '@/pages/restaurant/Menu';
import { AdminRestaurants } from '@/pages/admin/Restaurants';
import { AdminZones } from '@/pages/admin/Zones';
import { AdminPricing } from '@/pages/admin/Pricing';
import { AdminRefunds } from '@/pages/admin/Refunds';
import { AdminSupport } from '@/pages/admin/Support';
import { AdminReports } from '@/pages/admin/Reports';
import { AdminRiders } from '@/pages/admin/Riders';
import { RiderDeliveries } from '@/pages/rider/Deliveries';
import { RiderOrderDetail } from '@/pages/rider/OrderDetail';
import { RiderSupport } from '@/pages/rider/Support';
import { RiderProfile } from '@/pages/rider/Profile';

export function App() {
  return (
    <MantineProvider theme={theme}>
      <Routes>
        <Route path="/customer" element={<CustomerLayout />}>
          <Route index element={<Navigate to="home" replace />} />
          <Route path="home" element={<CustomerHome />} />
          <Route path="search" element={<CustomerSearch />} />
          <Route path="orders" element={<CustomerOrders />} />
          <Route path="profile" element={<CustomerProfile />} />
          <Route path="checkout" element={<CustomerCheckout />} />
          <Route path="payment" element={<CustomerPayment />} />
          <Route path="order-confirmation/:orderId" element={<CustomerOrderConfirmation />} />
          <Route path="orders/:orderId" element={<CustomerOrderTracking />} />
          <Route path="restaurant/:restaurantId" element={<CustomerRestaurant />} />
        </Route>

        <Route path="/restaurant" element={<RestaurantLayout />}>
          <Route index element={<Navigate to="orders" replace />} />
          <Route path="orders" element={<RestaurantOrders />} />
          <Route path="menu" element={<RestaurantMenu />} />
        </Route>

        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="restaurants" replace />} />
          <Route path="restaurants" element={<AdminRestaurants />} />
          <Route path="zones" element={<AdminZones />} />
          <Route path="pricing" element={<AdminPricing />} />
          <Route path="refunds" element={<AdminRefunds />} />
          <Route path="support" element={<AdminSupport />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="riders" element={<AdminRiders />} />
        </Route>

        <Route path="/rider" element={<RiderLayout />}>
          <Route index element={<Navigate to="deliveries" replace />} />
          <Route path="deliveries" element={<RiderDeliveries />} />
          <Route path="deliveries/:orderId" element={<RiderOrderDetail />} />
          <Route path="support" element={<RiderSupport />} />
          <Route path="profile" element={<RiderProfile />} />
        </Route>

        <Route path="*" element={<Navigate to="/customer/home" replace />} />
      </Routes>
    </MantineProvider>
  );
}
