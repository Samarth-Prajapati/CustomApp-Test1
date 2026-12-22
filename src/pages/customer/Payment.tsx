import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Box, Text, UnstyledButton } from '@mantine/core';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { clearCart } from '@/features/cart/cartSlice';
import { addOrder } from '@/features/customerOrders/customerOrdersSlice';
import { useNotifications } from '@/hooks/useNotifications';
import type { PaymentMethod } from '@/features/customerOrders/customerOrdersSlice';

interface LocationState {
  paymentMethod: PaymentMethod;
  total: number;
  subtotal: number;
  deliveryFee: number;
  platformFee: number;
}

function BackIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M19 12H5M12 5l-7 7 7 7" stroke="#1A1B1E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Spinner() {
  return (
    <Box
      style={{
        width: '36px',
        height: '36px',
        borderRadius: '50%',
        border: '3px solid #E9ECEF',
        borderTopColor: '#1A1B1E',
        animation: 'qp-spin 0.7s linear infinite',
        marginBottom: '12px',
      }}
    />
  );
}

function generateOrderId() {
  return `QP-${Date.now().toString(36).toUpperCase()}`;
}

export function CustomerPayment() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { notify } = useNotifications();

  const state = (location.state as LocationState | null) ?? {
    paymentMethod: 'upi' as PaymentMethod,
    total: 0,
    subtotal: 0,
    deliveryFee: 30,
    platformFee: 5,
  };

  const cart = useAppSelector((s) => s.cart);
  const { paymentMethod, total, deliveryFee } = state;

  const [fieldValue, setFieldValue] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [processing, setProcessing] = useState(false);

  const TITLES: Record<PaymentMethod, string> = {
    upi: 'Pay via UPI',
    card: 'Enter card details',
    cod: 'Cash on delivery',
  };

  const EMOJIS: Record<PaymentMethod, string> = {
    upi: '📱',
    card: '💳',
    cod: '💵',
  };

  const PLACEHOLDERS: Record<PaymentMethod, string> = {
    upi: 'yourname@upi',
    card: '1234 5678 9012 3456',
    cod: '',
  };

  const SUBS: Record<PaymentMethod, string> = {
    upi: 'Enter your UPI ID to pay',
    card: 'Enter your 16-digit card number',
    cod: `Pay ₹${total} in cash when order arrives`,
  };

  const BTN_TEXT: Record<PaymentMethod, string> = {
    upi: 'Pay now',
    card: 'Pay now',
    cod: 'Confirm order',
  };

  async function handlePay() {
    if (paymentMethod !== 'cod') {
      if (!fieldValue.trim()) {
        setFieldError(paymentMethod === 'upi' ? 'Please enter a valid UPI ID' : 'Please enter a valid card number');
        return;
      }
      if (paymentMethod === 'upi' && !fieldValue.includes('@')) {
        setFieldError('Enter a valid UPI ID (e.g. name@upi)');
        return;
      }
    }

    setFieldError('');
    setProcessing(true);
    await new Promise((r) => setTimeout(r, 1800));

    const orderId = generateOrderId();
    dispatch(
      addOrder({
        id: orderId,
        restaurantId: cart.restaurantId ?? 'unknown',
        restaurantName: cart.restaurantName,
        items: cart.items,
        subtotal: cart.items.reduce((s, i) => s + i.price * i.quantity, 0),
        deliveryFee,
        total,
        paymentMethod,
        paymentStatus: paymentMethod === 'cod' ? 'pending_cod' : 'paid',
        status: 'placed',
        placedAt: new Date().toISOString(),
      }),
    );

    notify('Order confirmed!', `Your order from ${cart.restaurantName} is confirmed.`, { orderId });
    dispatch(clearCart());
    setProcessing(false);
    navigate(`/customer/orders/${orderId}`, { replace: true });
  }

  return (
    <Box style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      <style>{`@keyframes qp-spin { to { transform: rotate(360deg); } }`}</style>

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
        <Text fw={700} size="md" style={{ color: '#1A1B1E' }}>{TITLES[paymentMethod]}</Text>
      </Box>

      {/* Body */}
      <Box
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px 16px',
          textAlign: 'center',
        }}
      >
        {processing ? (
          <>
            <Spinner />
            <Text size="sm" c="#868E96">
              {paymentMethod === 'cod' ? 'Placing your order…' : 'Confirming payment…'}
            </Text>
          </>
        ) : (
          <>
            <Text style={{ fontSize: '52px', marginBottom: '16px', lineHeight: 1 }}>
              {EMOJIS[paymentMethod]}
            </Text>
            <Text
              fw={700}
              style={{ fontSize: '36px', letterSpacing: '-0.04em', color: '#1A1B1E', marginBottom: '6px' }}
            >
              ₹{total}
            </Text>
            <Text size="sm" c="#868E96" style={{ marginBottom: '28px' }}>
              {SUBS[paymentMethod]}
            </Text>

            {paymentMethod !== 'cod' && (
              <Box style={{ width: '100%', maxWidth: '280px', marginBottom: '16px' }}>
                <input
                  type="text"
                  value={fieldValue}
                  onChange={(e) => { setFieldValue(e.target.value); setFieldError(''); }}
                  placeholder={PLACEHOLDERS[paymentMethod]}
                  autoComplete="off"
                  style={{
                    width: '100%',
                    border: `1.5px solid ${fieldError ? '#E03131' : '#E9ECEF'}`,
                    borderRadius: '8px',
                    padding: '14px 16px',
                    fontFamily: 'Inter, system-ui, sans-serif',
                    fontSize: '15px',
                    color: '#1A1B1E',
                    outline: 'none',
                    textAlign: 'center',
                    backgroundColor: '#FFFFFF',
                  }}
                />
                {fieldError && (
                  <Text size="xs" style={{ color: '#E03131', marginTop: '6px', textAlign: 'left' }}>
                    {fieldError}
                  </Text>
                )}
              </Box>
            )}

            <button
              onClick={handlePay}
              style={{
                width: '100%',
                maxWidth: '280px',
                backgroundColor: '#1A1B1E',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '8px',
                padding: '16px',
                fontFamily: 'Inter, system-ui, sans-serif',
                fontSize: '15px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {BTN_TEXT[paymentMethod]}
            </button>
          </>
        )}
      </Box>

      <Box style={{ height: '64px', flexShrink: 0 }} />
    </Box>
  );
}
