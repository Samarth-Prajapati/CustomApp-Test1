import { useNavigate } from 'react-router-dom';
import { Box, Text, Group, Stack, Badge, Button, UnstyledButton } from '@mantine/core';
import { useAppSelector } from '@/hooks/redux';
import type { CustomerOrder } from '@/features/customerOrders/customerOrdersSlice';

const PAYMENT_LABELS: Record<CustomerOrder['paymentMethod'], string> = {
  upi: 'UPI',
  card: 'Card',
  cod: 'COD',
};

const ORDER_STATUS_LABELS: Record<CustomerOrder['status'], string> = {
  placed: 'Placed',
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
};

const ORDER_STATUS_COLORS: Record<CustomerOrder['status'], string> = {
  placed: '#1971C2',
  confirmed: '#7B3FD0',
  preparing: '#F59F00',
  out_for_delivery: '#E8590C',
  delivered: '#2F9E44',
};

function formatRelative(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function CustomerOrders() {
  const navigate = useNavigate();
  const orders = useAppSelector((s) => s.customerOrders.orders);

  if (orders.length === 0) {
    return (
      <Box p="md" style={{ textAlign: 'center', paddingTop: '64px' }}>
        <Box mb="16px" style={{ display: 'flex', justifyContent: 'center' }}>
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" opacity={0.25}>
            <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" stroke="#1A1B1E" strokeWidth="1.5" />
            <line x1="3" y1="6" x2="21" y2="6" stroke="#1A1B1E" strokeWidth="1.5" />
            <path d="M16 10a4 4 0 01-8 0" stroke="#1A1B1E" strokeWidth="1.5" />
          </svg>
        </Box>
        <Text fw={700} size="lg" style={{ color: '#1A1B1E' }} mb="6px">No orders yet</Text>
        <Text size="sm" c="#868E96" mb="24px">Browse restaurants and place your first order.</Text>
        <Button
          style={{ backgroundColor: '#E8590C', borderRadius: '12px', height: '48px' }}
          onClick={() => navigate('/customer/home')}
        >
          Browse restaurants
        </Button>
      </Box>
    );
  }

  return (
    <Box p="md">
      <Text fw={700} style={{ fontSize: '22px', color: '#1A1B1E' }} mb="4px">Your Orders</Text>
      <Text size="sm" c="#5C6168" mb="20px">
        {orders.length} order{orders.length !== 1 ? 's' : ''}
      </Text>

      <Stack gap="12px">
        {orders.map((order) => (
          <UnstyledButton
            key={order.id}
            onClick={() => navigate(`/customer/orders/${order.id}`)}
            style={{ width: '100%' }}
          >
            <Box
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '12px',
                border: '1px solid #E9ECEF',
                boxShadow: '0 2px 8px rgba(26,27,30,0.08)',
                padding: '16px',
              }}
            >
              <Group justify="space-between" align="flex-start" mb="12px">
                <Box>
                  <Text fw={700} size="sm" style={{ color: '#1A1B1E' }}>{order.restaurantName}</Text>
                  <Text size="xs" c="#868E96" mt="2px">
                    {order.items.length} item{order.items.length !== 1 ? 's' : ''} · {formatRelative(order.placedAt)}
                  </Text>
                </Box>
                <Badge
                  size="sm"
                  style={{
                    backgroundColor: ORDER_STATUS_COLORS[order.status] + '20',
                    color: ORDER_STATUS_COLORS[order.status],
                    border: `1px solid ${ORDER_STATUS_COLORS[order.status]}40`,
                    fontWeight: 600,
                  }}
                >
                  {ORDER_STATUS_LABELS[order.status]}
                </Badge>
              </Group>

              <Box style={{ borderTop: '1px solid #F8F9FA', paddingTop: '12px' }}>
                <Group justify="space-between" align="center">
                  <Group gap="8px" align="center">
                    <Box
                      style={{
                        backgroundColor:
                          order.paymentStatus === 'paid' ? '#EBFBEE' : '#FFF9DB',
                        borderRadius: '999px',
                        padding: '2px 10px',
                      }}
                    >
                      <Text
                        size="xs"
                        fw={600}
                        style={{ color: order.paymentStatus === 'paid' ? '#2B8A3E' : '#E67700' }}
                      >
                        {order.paymentStatus === 'paid'
                          ? `Paid via ${PAYMENT_LABELS[order.paymentMethod]}`
                          : 'Pay on delivery'}
                      </Text>
                    </Box>
                  </Group>
                  <Text fw={700} size="sm" style={{ color: '#1A1B1E' }}>₹{order.total.toFixed(0)}</Text>
                </Group>
              </Box>
            </Box>
          </UnstyledButton>
        ))}
      </Stack>
    </Box>
  );
}
