import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Text, Button, Group, Stack, UnstyledButton } from '@mantine/core';
import { useAppSelector } from '@/hooks/redux';
import type { PaymentMethod } from '@/features/customerOrders/customerOrdersSlice';

function BackIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M19 12H5M12 5l-7 7 7 7" stroke="#1A1B1E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function UpiIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <rect width="24" height="24" rx="6" fill="#7B3FD0" />
      <text x="4" y="17" fontSize="11" fontWeight="700" fill="white" fontFamily="sans-serif">UPI</text>
    </svg>
  );
}

function CardIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <rect x="2" y="5" width="20" height="14" rx="3" stroke="#1A1B1E" strokeWidth="2" />
      <path d="M2 10h20" stroke="#1A1B1E" strokeWidth="2" />
      <rect x="5" y="14" width="4" height="2" rx="1" fill="#1A1B1E" />
    </svg>
  );
}

function CodIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke="#2B8A3E" strokeWidth="2" />
      <path d="M12 7v2m0 6v2M9.5 10.5a2.5 2.5 0 015 0c0 1.5-2.5 2-2.5 3.5" stroke="#2B8A3E" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

const PLATFORM_FEE = 5;

const PAYMENT_METHODS: { key: PaymentMethod; label: string; desc: string; icon: React.ReactNode }[] = [
  { key: 'upi', label: 'UPI', desc: 'Pay instantly via any UPI app', icon: <UpiIcon /> },
  { key: 'card', label: 'Credit / Debit card', desc: 'Visa, Mastercard, RuPay', icon: <CardIcon /> },
  { key: 'cod', label: 'Cash on delivery', desc: 'Pay when your order arrives', icon: <CodIcon /> },
];

export function CustomerCheckout() {
  const navigate = useNavigate();
  const cart = useAppSelector((s) => s.cart);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');

  const subtotal = cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const total = subtotal + cart.deliveryFee + PLATFORM_FEE;

  if (cart.items.length === 0) {
    return (
      <Box p="md" style={{ textAlign: 'center', paddingTop: '64px' }}>
        <Text size="lg" fw={600} c="#1A1B1E" mb="xs">Your cart is empty</Text>
        <Text c="dimmed" mb="lg">Go back and add items to place an order.</Text>
        <Button
          style={{ backgroundColor: '#E8590C', borderRadius: '12px', height: '48px' }}
          onClick={() => navigate('/customer/home')}
        >
          Browse restaurants
        </Button>
      </Box>
    );
  }

  function handlePlaceOrder() {
    navigate('/customer/payment', {
      state: { paymentMethod, total, subtotal, deliveryFee: cart.deliveryFee, platformFee: PLATFORM_FEE },
    });
  }

  return (
    <Box style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      {/* Header */}
      <Box
        style={{
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #E9ECEF',
          padding: '12px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          flexShrink: 0,
        }}
      >
        <UnstyledButton
          onClick={() => navigate(-1)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            backgroundColor: '#F8F9FA',
          }}
        >
          <BackIcon />
        </UnstyledButton>
        <Text fw={700} size="md" style={{ color: '#1A1B1E' }}>Your order</Text>
      </Box>

      <Box style={{ flex: 1, overflowY: 'auto' }}>

        {/* Delivery address */}
        <Box style={{ padding: '16px', backgroundColor: '#FFFFFF', borderBottom: '1px solid #E9ECEF' }}>
          <Text size="xs" fw={600} style={{ textTransform: 'uppercase', letterSpacing: '0.07em', color: '#868E96', marginBottom: '10px' }}>
            Delivery address
          </Text>
          <Box
            style={{
              backgroundColor: '#F8F9FA',
              border: '1px solid #E9ECEF',
              borderRadius: '8px',
              padding: '12px',
            }}
          >
            <Text size="xs" fw={700} style={{ color: '#1A1B1E', marginBottom: '3px' }}>Home</Text>
            <Text size="xs" c="#868E96" style={{ lineHeight: 1.5 }}>
              42, Lane 7, North Main Road, Koregaon Park, Pune — 411001
            </Text>
          </Box>
        </Box>

        {/* Order summary */}
        <Box style={{ padding: '16px', backgroundColor: '#FFFFFF', borderBottom: '1px solid #E9ECEF' }}>
          <Text size="xs" fw={600} style={{ textTransform: 'uppercase', letterSpacing: '0.07em', color: '#868E96', marginBottom: '10px' }}>
            Order summary
          </Text>
          <Stack gap="6px">
            {cart.items.map((item) => (
              <Group key={item.id} justify="space-between" align="flex-start">
                <Box>
                  <Text size="sm" style={{ color: '#1A1B1E' }}>{item.name}</Text>
                  <Text size="xs" c="#868E96">× {item.quantity}</Text>
                </Box>
                <Text size="sm" fw={600} style={{ color: '#1A1B1E' }}>₹{(item.price * item.quantity).toFixed(0)}</Text>
              </Group>
            ))}
          </Stack>
        </Box>

        {/* Payment method */}
        <Box style={{ padding: '16px', backgroundColor: '#FFFFFF', borderBottom: '1px solid #E9ECEF' }}>
          <Text size="xs" fw={600} style={{ textTransform: 'uppercase', letterSpacing: '0.07em', color: '#868E96', marginBottom: '10px' }}>
            Payment method
          </Text>
          <Stack gap="8px">
            {PAYMENT_METHODS.map(({ key, label, desc, icon }) => {
              const selected = paymentMethod === key;
              return (
                <UnstyledButton
                  key={key}
                  onClick={() => setPaymentMethod(key)}
                  style={{ width: '100%' }}
                >
                  <Box
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '12px 14px',
                      border: selected ? '1.5px solid #E8590C' : '1.5px solid #E9ECEF',
                      borderRadius: '8px',
                      backgroundColor: selected ? '#FFF4E6' : '#FFFFFF',
                      transition: 'border-color 0.15s, background-color 0.15s',
                    }}
                  >
                    <Box
                      style={{
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        border: selected ? '2px solid #E8590C' : '2px solid #DEE2E6',
                        position: 'relative',
                        flexShrink: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {selected && (
                        <Box style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#E8590C' }} />
                      )}
                    </Box>
                    <Box
                      style={{
                        width: '34px',
                        height: '34px',
                        borderRadius: '6px',
                        backgroundColor: '#F8F9FA',
                        border: '1px solid #E9ECEF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {icon}
                    </Box>
                    <Box style={{ flex: 1 }}>
                      <Text fw={600} size="sm" style={{ color: '#1A1B1E' }}>{label}</Text>
                      <Text size="xs" c="#868E96">{desc}</Text>
                    </Box>
                  </Box>
                </UnstyledButton>
              );
            })}
          </Stack>
        </Box>

        {/* Bill details */}
        <Box style={{ padding: '16px', backgroundColor: '#FFFFFF', borderBottom: '1px solid #E9ECEF' }}>
          <Text size="xs" fw={600} style={{ textTransform: 'uppercase', letterSpacing: '0.07em', color: '#868E96', marginBottom: '10px' }}>
            Bill details
          </Text>
          <Stack gap="6px">
            <Group justify="space-between">
              <Text size="sm" c="#868E96">Item total</Text>
              <Text size="sm" c="#868E96">₹{subtotal.toFixed(0)}</Text>
            </Group>
            <Group justify="space-between">
              <Text size="sm" c="#868E96">Delivery fee</Text>
              <Text size="sm" c="#868E96">₹{cart.deliveryFee}</Text>
            </Group>
            <Group justify="space-between">
              <Text size="sm" c="#868E96">Platform fee</Text>
              <Text size="sm" c="#868E96">₹{PLATFORM_FEE}</Text>
            </Group>
            <Box style={{ borderTop: '1px solid #E9ECEF', paddingTop: '10px', marginTop: '4px' }}>
              <Group justify="space-between">
                <Text fw={700} size="md" style={{ color: '#1A1B1E' }}>Total</Text>
                <Text fw={700} size="md" style={{ color: '#1A1B1E' }}>₹{total.toFixed(0)}</Text>
              </Group>
            </Box>
          </Stack>
        </Box>
      </Box>

      {/* Place order button */}
      <Box style={{ padding: '14px 16px', backgroundColor: '#FFFFFF', borderTop: '1px solid #E9ECEF', flexShrink: 0 }}>
        <Button
          style={{
            width: '100%',
            height: '48px',
            borderRadius: '8px',
            backgroundColor: '#1A1B1E',
            fontSize: '15px',
            fontWeight: 700,
            letterSpacing: '-0.01em',
          }}
          onClick={handlePlaceOrder}
        >
          Place order · ₹{total.toFixed(0)}
        </Button>
      </Box>

      <Box style={{ height: '64px', flexShrink: 0 }} />
    </Box>
  );
}
