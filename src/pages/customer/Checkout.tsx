import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Text, Button, Group, Stack, TextInput, Loader, UnstyledButton } from '@mantine/core';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { clearCart } from '@/features/cart/cartSlice';
import { addOrder } from '@/features/customerOrders/customerOrdersSlice';
import type { PaymentMethod } from '@/features/customerOrders/customerOrdersSlice';
import { useNotifications } from '@/hooks/useNotifications';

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

function BackIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M19 12H5M12 5l-7 7 7 7" stroke="#1A1B1E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="2" />
      <path d="M8 11V7a4 4 0 018 0v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

type ProcessingState = 'idle' | 'processing' | 'success';

export function CustomerCheckout() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const cart = useAppSelector((s) => s.cart);
  const { notify } = useNotifications();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [upiId, setUpiId] = useState('');
  const [upiError, setUpiError] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardErrors, setCardErrors] = useState<Record<string, string>>({});
  const [processing, setProcessing] = useState<ProcessingState>('idle');

  const subtotal = cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const total = subtotal + cart.deliveryFee;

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

  function formatCardNumber(value: string) {
    const digits = value.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(.{4})/g, '$1 ').trim();
  }

  function formatExpiry(value: string) {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  }

  function generateOrderId() {
    return `QP-${Date.now().toString(36).toUpperCase()}`;
  }

  function completeOrder(method: PaymentMethod, paymentStatus: 'paid' | 'pending_cod') {
    const orderId = generateOrderId();
    dispatch(
      addOrder({
        id: orderId,
        restaurantId: cart.restaurantId ?? 'unknown',
        restaurantName: cart.restaurantName,
        items: cart.items,
        subtotal,
        deliveryFee: cart.deliveryFee,
        total,
        paymentMethod: method,
        paymentStatus,
        status: 'placed',
        placedAt: new Date().toISOString(),
      }),
    );
    notify('Order placed!', `Your order from ${cart.restaurantName} is on its way.`, { orderId });
    dispatch(clearCart());
    navigate(`/customer/order-confirmation/${orderId}`);
  }

  async function handleUpiPay() {
    if (!upiId.includes('@')) {
      setUpiError('Enter a valid UPI ID (e.g. name@upi)');
      return;
    }
    setUpiError('');
    setProcessing('processing');
    await new Promise((r) => setTimeout(r, 2000));
    setProcessing('success');
    await new Promise((r) => setTimeout(r, 400));
    completeOrder('upi', 'paid');
  }

  async function handleCardPay() {
    const errors: Record<string, string> = {};
    const digits = cardNumber.replace(/\s/g, '');
    if (digits.length !== 16) errors.cardNumber = 'Enter a valid 16-digit card number';
    if (!cardExpiry.match(/^\d{2}\/\d{2}$/)) errors.cardExpiry = 'Enter expiry as MM/YY';
    if (cardCvv.length !== 3) errors.cardCvv = '3-digit CVV required';
    if (!cardName.trim()) errors.cardName = 'Enter name on card';
    setCardErrors(errors);
    if (Object.keys(errors).length > 0) return;
    setProcessing('processing');
    await new Promise((r) => setTimeout(r, 2000));
    setProcessing('success');
    await new Promise((r) => setTimeout(r, 400));
    completeOrder('card', 'paid');
  }

  function handleCodPlace() {
    completeOrder('cod', 'pending_cod');
  }

  const PAYMENT_METHODS: { key: PaymentMethod; label: string; icon: React.ReactNode; sub: string }[] = [
    { key: 'upi', label: 'UPI', icon: <UpiIcon />, sub: 'PhonePe, GPay, Paytm & more' },
    { key: 'card', label: 'Card', icon: <CardIcon />, sub: 'Credit or debit card' },
    { key: 'cod', label: 'Cash on Delivery', icon: <CodIcon />, sub: 'Pay when order arrives' },
  ];

  const isProcessing = processing === 'processing';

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
          onClick={() => navigate('/customer/home')}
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
        <Text fw={700} size="md" style={{ color: '#1A1B1E' }}>Checkout</Text>
      </Box>

      <Box style={{ flex: 1, overflowY: 'auto', paddingBottom: '24px' }}>
        {/* Order summary */}
        <Box style={{ padding: '16px', backgroundColor: '#FFFFFF', borderBottom: '8px solid #F8F9FA' }}>
          <Text fw={700} size="sm" c="#868E96" mb="sm" style={{ letterSpacing: '0.5px' }}>ORDER SUMMARY</Text>
          <Text fw={700} size="md" style={{ color: '#1A1B1E' }} mb="md">{cart.restaurantName}</Text>

          <Stack gap="10px" mb="md">
            {cart.items.map((item) => (
              <Group key={item.id} justify="space-between" align="center">
                <Group gap="8px" align="center">
                  <Box
                    style={{
                      minWidth: '22px',
                      height: '22px',
                      borderRadius: '4px',
                      backgroundColor: '#FFF4E6',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text size="xs" fw={700} style={{ color: '#E8590C' }}>{item.quantity}</Text>
                  </Box>
                  <Text size="sm" style={{ color: '#1A1B1E' }}>{item.name}</Text>
                </Group>
                <Text size="sm" fw={500} style={{ color: '#1A1B1E' }}>₹{(item.price * item.quantity).toFixed(0)}</Text>
              </Group>
            ))}
          </Stack>

          <Box style={{ borderTop: '1px dashed #E9ECEF', paddingTop: '12px' }}>
            <Group justify="space-between" mb="6px">
              <Text size="sm" c="#5C6168">Subtotal</Text>
              <Text size="sm" c="#5C6168">₹{subtotal.toFixed(0)}</Text>
            </Group>
            <Group justify="space-between" mb="12px">
              <Text size="sm" c="#5C6168">Delivery fee</Text>
              <Text size="sm" c="#5C6168">₹{cart.deliveryFee}</Text>
            </Group>
            <Group justify="space-between">
              <Text fw={700} size="md" style={{ color: '#1A1B1E' }}>Total</Text>
              <Text fw={700} size="md" style={{ color: '#1A1B1E' }}>₹{total.toFixed(0)}</Text>
            </Group>
          </Box>
        </Box>

        {/* Payment method selector */}
        <Box style={{ padding: '16px', backgroundColor: '#FFFFFF', marginTop: '8px', borderBottom: '8px solid #F8F9FA' }}>
          <Text fw={700} size="sm" c="#868E96" mb="sm" style={{ letterSpacing: '0.5px' }}>PAYMENT METHOD</Text>
          <Stack gap="10px">
            {PAYMENT_METHODS.map(({ key, label, icon, sub }) => {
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
                      padding: '14px 16px',
                      borderRadius: '12px',
                      border: selected ? '2px solid #E8590C' : '1.5px solid #E9ECEF',
                      backgroundColor: selected ? '#FFF4E6' : '#FFFFFF',
                      transition: 'all 0.15s',
                    }}
                  >
                    <Box
                      style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        border: selected ? '2px solid #E8590C' : '2px solid #DEE2E6',
                        backgroundColor: selected ? '#E8590C' : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {selected && (
                        <Box style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#FFFFFF' }} />
                      )}
                    </Box>
                    {icon}
                    <Box style={{ flex: 1 }}>
                      <Text fw={600} size="sm" style={{ color: '#1A1B1E' }}>{label}</Text>
                      <Text size="xs" c="#868E96">{sub}</Text>
                    </Box>
                  </Box>
                </UnstyledButton>
              );
            })}
          </Stack>
        </Box>

        {/* Payment form */}
        <Box style={{ padding: '16px', backgroundColor: '#FFFFFF', marginTop: '8px' }}>
          {paymentMethod === 'upi' && (
            <Stack gap="16px">
              <Text fw={700} size="sm" c="#868E96" style={{ letterSpacing: '0.5px' }}>UPI PAYMENT</Text>
              <TextInput
                label="UPI ID"
                placeholder="yourname@upi"
                value={upiId}
                onChange={(e) => { setUpiId(e.currentTarget.value); setUpiError(''); }}
                error={upiError}
                styles={{
                  input: { height: '44px', borderRadius: '12px', fontSize: '14px' },
                  label: { fontSize: '13px', fontWeight: 500, color: '#5C6168', marginBottom: '6px' },
                }}
              />
              {isProcessing ? (
                <Box
                  style={{
                    height: '48px',
                    borderRadius: '12px',
                    backgroundColor: '#FFF4E6',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                  }}
                >
                  <Loader size={18} color="#E8590C" />
                  <Text size="sm" fw={600} style={{ color: '#E8590C' }}>Connecting to UPI app…</Text>
                </Box>
              ) : (
                <Button
                  style={{ height: '48px', borderRadius: '12px', backgroundColor: '#E8590C', fontSize: '15px', fontWeight: 600 }}
                  onClick={handleUpiPay}
                  disabled={!upiId}
                >
                  Pay ₹{total.toFixed(0)} via UPI
                </Button>
              )}
            </Stack>
          )}

          {paymentMethod === 'card' && (
            <Stack gap="16px">
              <Group align="center" gap="6px" mb={-4}>
                <Text fw={700} size="sm" c="#868E96" style={{ letterSpacing: '0.5px' }}>CARD DETAILS</Text>
                <Group gap="4px" align="center" style={{ color: '#2F9E44' }}>
                  <LockIcon />
                  <Text size="xs" c="#2F9E44" fw={500}>Secure</Text>
                </Group>
              </Group>
              <TextInput
                label="Card number"
                placeholder="1234 5678 9012 3456"
                value={cardNumber}
                onChange={(e) => setCardNumber(formatCardNumber(e.currentTarget.value))}
                maxLength={19}
                error={cardErrors.cardNumber}
                styles={{
                  input: { height: '44px', borderRadius: '12px', fontSize: '14px', letterSpacing: '1px' },
                  label: { fontSize: '13px', fontWeight: 500, color: '#5C6168', marginBottom: '6px' },
                }}
              />
              <Group gap="12px">
                <Box style={{ flex: 1 }}>
                  <TextInput
                    label="Expiry"
                    placeholder="MM/YY"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(formatExpiry(e.currentTarget.value))}
                    maxLength={5}
                    error={cardErrors.cardExpiry}
                    styles={{
                      input: { height: '44px', borderRadius: '12px', fontSize: '14px' },
                      label: { fontSize: '13px', fontWeight: 500, color: '#5C6168', marginBottom: '6px' },
                    }}
                  />
                </Box>
                <Box style={{ flex: 1 }}>
                  <TextInput
                    label="CVV"
                    placeholder="•••"
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.currentTarget.value.replace(/\D/g, '').slice(0, 3))}
                    maxLength={3}
                    type="password"
                    error={cardErrors.cardCvv}
                    styles={{
                      input: { height: '44px', borderRadius: '12px', fontSize: '14px' },
                      label: { fontSize: '13px', fontWeight: 500, color: '#5C6168', marginBottom: '6px' },
                    }}
                  />
                </Box>
              </Group>
              <TextInput
                label="Name on card"
                placeholder="As printed on card"
                value={cardName}
                onChange={(e) => setCardName(e.currentTarget.value)}
                error={cardErrors.cardName}
                styles={{
                  input: { height: '44px', borderRadius: '12px', fontSize: '14px' },
                  label: { fontSize: '13px', fontWeight: 500, color: '#5C6168', marginBottom: '6px' },
                }}
              />
              {isProcessing ? (
                <Box
                  style={{
                    height: '48px',
                    borderRadius: '12px',
                    backgroundColor: '#EBFBEE',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                  }}
                >
                  <Loader size={18} color="#2F9E44" />
                  <Text size="sm" fw={600} style={{ color: '#2F9E44' }}>Processing payment…</Text>
                </Box>
              ) : (
                <Button
                  style={{ height: '48px', borderRadius: '12px', backgroundColor: '#1A1B1E', fontSize: '15px', fontWeight: 600 }}
                  leftSection={<LockIcon />}
                  onClick={handleCardPay}
                >
                  Pay ₹{total.toFixed(0)} securely
                </Button>
              )}
            </Stack>
          )}

          {paymentMethod === 'cod' && (
            <Stack gap="16px">
              <Text fw={700} size="sm" c="#868E96" style={{ letterSpacing: '0.5px' }}>CASH ON DELIVERY</Text>
              <Box
                style={{
                  padding: '16px',
                  borderRadius: '12px',
                  backgroundColor: '#EBFBEE',
                  border: '1px solid #B2F2BB',
                }}
              >
                <Text size="sm" fw={500} style={{ color: '#2B8A3E' }}>
                  Pay ₹{total.toFixed(0)} in cash when your order arrives.
                </Text>
                <Text size="xs" c="#2B8A3E" mt="6px">
                  Please keep exact change ready for a smooth handover.
                </Text>
              </Box>
              <Button
                style={{ height: '48px', borderRadius: '12px', backgroundColor: '#2B8A3E', fontSize: '15px', fontWeight: 600 }}
                onClick={handleCodPlace}
              >
                Place Order — Pay on Delivery
              </Button>
            </Stack>
          )}
        </Box>
      </Box>
    </Box>
  );
}
