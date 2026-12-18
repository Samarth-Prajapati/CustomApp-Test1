import { useParams, useNavigate } from 'react-router-dom';
import { Box, Text, Button, Stack, Group } from '@mantine/core';
import { useAppSelector } from '@/hooks/redux';

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  upi: 'UPI',
  card: 'Card',
  cod: 'Cash on Delivery',
};

function CheckAnimation() {
  return (
    <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
      <circle cx="40" cy="40" r="40" fill="#EBFBEE" />
      <circle cx="40" cy="40" r="32" fill="#2F9E44" />
      <path
        d="M24 40l11 11 21-21"
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke="#868E96" strokeWidth="2" />
      <path d="M12 7v5l3 3" stroke="#868E96" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function CustomerOrderConfirmation() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const order = useAppSelector((s) => s.customerOrders.orders.find((o) => o.id === orderId));

  if (!order) {
    return (
      <Box p="md" style={{ textAlign: 'center', paddingTop: '64px' }}>
        <Text size="lg" fw={600} c="#1A1B1E" mb="xs">Order not found</Text>
        <Button
          mt="md"
          style={{ backgroundColor: '#E8590C', borderRadius: '12px', height: '48px' }}
          onClick={() => navigate('/customer/home')}
        >
          Back to home
        </Button>
      </Box>
    );
  }

  const isPaid = order.paymentStatus === 'paid';

  return (
    <Box
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '40px 24px 32px',
        textAlign: 'center',
        minHeight: '100%',
      }}
    >
      <CheckAnimation />

      <Text
        fw={700}
        style={{ fontSize: '24px', color: '#1A1B1E', marginTop: '24px', marginBottom: '8px' }}
      >
        Order placed!
      </Text>
      <Text c="#5C6168" size="sm" mb="24px">
        {order.restaurantName} has received your order.
      </Text>

      {/* Order ID chip */}
      <Box
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          backgroundColor: '#F8F9FA',
          borderRadius: '999px',
          padding: '6px 14px',
          border: '1px solid #E9ECEF',
          marginBottom: '16px',
        }}
      >
        <Text size="xs" c="#868E96" fw={500}>Order</Text>
        <Text size="xs" fw={700} style={{ color: '#1A1B1E', letterSpacing: '0.5px' }}>{order.id}</Text>
      </Box>

      {/* Payment status */}
      <Box
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          backgroundColor: isPaid ? '#EBFBEE' : '#FFF9DB',
          borderRadius: '999px',
          padding: '6px 14px',
          border: `1px solid ${isPaid ? '#B2F2BB' : '#FFE066'}`,
          marginBottom: '32px',
        }}
      >
        <Box
          style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: isPaid ? '#2F9E44' : '#F59F00',
          }}
        />
        <Text size="xs" fw={600} style={{ color: isPaid ? '#2B8A3E' : '#E67700' }}>
          {isPaid
            ? `Payment received via ${PAYMENT_METHOD_LABELS[order.paymentMethod]}`
            : `Pay ₹${order.total} in cash on delivery`}
        </Text>
      </Box>

      {/* Estimated time card */}
      <Box
        style={{
          width: '100%',
          maxWidth: '340px',
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '20px',
          boxShadow: '0 2px 8px rgba(26,27,30,0.08)',
          border: '1px solid #E9ECEF',
          marginBottom: '32px',
        }}
      >
        <Text size="xs" c="#868E96" fw={500} mb="6px">ESTIMATED DELIVERY</Text>
        <Group gap="6px" align="center" justify="center">
          <ClockIcon />
          <Text fw={700} style={{ fontSize: '28px', color: '#E8590C' }}>~30</Text>
          <Text fw={600} size="lg" c="#1A1B1E">min</Text>
        </Group>
      </Box>

      {/* CTAs */}
      <Stack gap="12px" style={{ width: '100%', maxWidth: '340px' }}>
        <Button
          style={{
            height: '48px',
            borderRadius: '12px',
            backgroundColor: '#E8590C',
            fontSize: '15px',
            fontWeight: 600,
          }}
          onClick={() => navigate(`/customer/orders/${order.id}`)}
        >
          Track order
        </Button>
        <Button
          variant="subtle"
          style={{ color: '#E8590C', fontSize: '14px', fontWeight: 500 }}
          onClick={() => navigate('/customer/home')}
        >
          Back to home
        </Button>
      </Stack>
    </Box>
  );
}

