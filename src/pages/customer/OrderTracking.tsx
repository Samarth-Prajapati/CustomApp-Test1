import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Text, Group, Stack, Button, UnstyledButton, Badge } from '@mantine/core';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { updateOrderStatus } from '@/features/customerOrders/customerOrdersSlice';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { useNotifications } from '@/hooks/useNotifications';
import { useRiderLocationStream } from '@/hooks/useRiderLocationStream';
import { useOrderStatusStream } from '@/hooks/useOrderStatusStream';
import type { OrderStatus } from '@/features/customerOrders/customerOrdersSlice';

const STATUS_SEQUENCE: OrderStatus[] = [
  'placed',
  'confirmed',
  'preparing',
  'out_for_delivery',
  'delivered',
];

const STEP_META: Record<
  OrderStatus,
  { label: string; description: string; notifBody: string }
> = {
  placed: {
    label: 'Order placed',
    description: 'Your order has been sent to the restaurant.',
    notifBody: 'Your order has been placed successfully.',
  },
  confirmed: {
    label: 'Confirmed by restaurant',
    description: 'The restaurant has accepted your order.',
    notifBody: 'The restaurant confirmed your order!',
  },
  preparing: {
    label: 'Being prepared',
    description: 'The kitchen is preparing your food.',
    notifBody: 'Your food is being prepared.',
  },
  out_for_delivery: {
    label: 'Out for delivery',
    description: 'A rider has picked up your order.',
    notifBody: 'Your order is on the way!',
  },
  delivered: {
    label: 'Delivered',
    description: 'Enjoy your meal!',
    notifBody: 'Your order has been delivered. Enjoy!',
  },
};

const PAYMENT_LABELS: Record<string, string> = {
  upi: 'UPI',
  card: 'Card',
  cod: 'COD',
};

function BackIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path
        d="M19 12H5M12 5l-7 7 7 7"
        stroke="#1A1B1E"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
      <path
        d="M20 6L9 17l-5-5"
        stroke="white"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function WifiOffIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path
        d="M1 1l22 22M16.72 11.06A10.94 10.94 0 0119 12.55M5 12.55a10.94 10.94 0 015.17-2.39M10.71 5.05A16 16 0 0122.56 9M1.42 9a15.91 15.91 0 014.7-2.88M8.53 16.11a6 6 0 016.95 0M12 20h.01"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      style={{ transform: open ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s' }}
    >
      <path
        d="M6 9l6 6 6-6"
        stroke="#868E96"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function riderDotIcon() {
  return L.divIcon({
    className: '',
    html: `<div style="width:18px;height:18px;border-radius:50%;background:#E8590C;border:3px solid #FFFFFF;box-shadow:0 0 0 4px rgba(232,89,12,0.25)"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}


function StepCircle({ state }: { state: 'complete' | 'active' | 'pending' }) {
  if (state === 'complete') {
    return (
      <Box
        style={{
          width: '32px',
          height: '32px',
          borderRadius: '50%',
          backgroundColor: '#2F9E44',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <CheckIcon />
      </Box>
    );
  }

  if (state === 'active') {
    return (
      <Box
        style={{
          width: '32px',
          height: '32px',
          borderRadius: '50%',
          backgroundColor: '#E8590C',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          boxShadow: '0 0 0 6px rgba(232, 89, 12, 0.18)',
          animation: 'qp-pulse 2s ease-in-out infinite',
        }}
      >
        <Box
          style={{
            width: '10px',
            height: '10px',
            borderRadius: '50%',
            backgroundColor: '#FFFFFF',
          }}
        />
      </Box>
    );
  }

  return (
    <Box
      style={{
        width: '32px',
        height: '32px',
        borderRadius: '50%',
        backgroundColor: '#FFFFFF',
        border: '2px solid #DEE2E6',
        flexShrink: 0,
      }}
    />
  );
}

export function CustomerOrderTracking() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { isOnline } = useNetworkStatus();
  const { notify, requestPermission } = useNotifications();

  const order = useAppSelector((s) => s.customerOrders.orders.find((o) => o.id === orderId));
  const riderPos = useAppSelector((s) =>
    orderId ? s.riderLocation.positions[orderId] : undefined,
  );
  const [demoOpen, setDemoOpen] = useState(false);

  useRiderLocationStream(orderId ?? '');
  useOrderStatusStream(orderId ?? '');

  useEffect(() => {
    void requestPermission();
  }, [requestPermission]);

  if (!order) {
    return (
      <Box p="md" style={{ textAlign: 'center', paddingTop: '64px' }}>
        <Text size="lg" fw={600} c="#1A1B1E" mb="xs">Order not found</Text>
        <Button
          mt="md"
          style={{ backgroundColor: '#E8590C', borderRadius: '12px', height: '48px' }}
          onClick={() => navigate('/customer/orders')}
        >
          Back to orders
        </Button>
      </Box>
    );
  }

  const currentIndex = STATUS_SEQUENCE.indexOf(order.status);
  const nextStatus = currentIndex < STATUS_SEQUENCE.length - 1
    ? STATUS_SEQUENCE[currentIndex + 1]
    : null;

  function handleAdvanceStatus() {
    if (!nextStatus || !order) return;
    dispatch(updateOrderStatus({ orderId: order.id, status: nextStatus }));
    const meta = STEP_META[nextStatus];
    notify('QuickPlate', meta.notifBody, { orderId: order.id, orderStatus: nextStatus });
  }

  return (
    <Box style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      {/* Pulse animation keyframes injected as a style tag */}
      <style>{`
        @keyframes qp-pulse {
          0%, 100% { box-shadow: 0 0 0 6px rgba(232, 89, 12, 0.18); }
          50% { box-shadow: 0 0 0 10px rgba(232, 89, 12, 0.08); }
        }
      `}</style>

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
          onClick={() => navigate('/customer/orders')}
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
        <Box style={{ flex: 1 }}>
          <Text fw={700} size="md" style={{ color: '#1A1B1E', lineHeight: 1.2 }}>
            {order.restaurantName}
          </Text>
          <Text size="xs" c="#868E96">{order.id}</Text>
        </Box>
      </Box>

      {/* Offline banner */}
      {!isOnline && (
        <Box
          style={{
            backgroundColor: '#F59F00',
            color: '#1A1B1E',
            padding: '8px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flexShrink: 0,
          }}
        >
          <WifiOffIcon />
          <Text size="xs" fw={600}>You're offline — showing last known status</Text>
        </Box>
      )}

      <Box style={{ flex: 1, overflowY: 'auto', paddingBottom: '24px' }}>
        {/* Live rider map — shown only when out for delivery */}
        {order.status === 'out_for_delivery' && (
          <Box style={{ position: 'relative', height: '200px', flexShrink: 0 }}>
            <MapContainer
              center={
                riderPos
                  ? [riderPos.lat, riderPos.lng]
                  : [18.5204, 73.8567]
              }
              zoom={14}
              style={{ height: '100%', width: '100%' }}
              zoomControl={false}
              key={riderPos ? `${riderPos.lat}-${riderPos.lng}` : 'default'}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              />
              {riderPos && (
                <Marker position={[riderPos.lat, riderPos.lng]} icon={riderDotIcon()} />
              )}
            </MapContainer>
            <Box
              style={{
                position: 'absolute',
                top: '10px',
                left: '10px',
                zIndex: 1000,
                backgroundColor: '#FFFFFF',
                borderRadius: '20px',
                padding: '4px 10px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 2px 8px rgba(26,27,30,0.16)',
              }}
            >
              <Box
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: '#E8590C',
                  animation: 'qp-pulse 1.4s ease-in-out infinite',
                }}
              />
              <Text size="xs" fw={600} style={{ color: '#E8590C' }}>
                Rider en route
              </Text>
            </Box>
            {/* Drop-off marker overlay legend */}
            <Box
              style={{
                position: 'absolute',
                bottom: '10px',
                right: '10px',
                zIndex: 1000,
                backgroundColor: '#FFFFFF',
                borderRadius: '8px',
                padding: '5px 8px',
                boxShadow: '0 2px 8px rgba(26,27,30,0.12)',
                display: 'flex',
                flexDirection: 'column',
                gap: '3px',
              }}
            >
              <Group gap="5px" align="center">
                <Box style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#E8590C' }} />
                <Text size="xs" c="#1A1B1E">Rider</Text>
              </Group>
              <Group gap="5px" align="center">
                <Box style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#2F9E44' }} />
                <Text size="xs" c="#1A1B1E">Your location</Text>
              </Group>
            </Box>
          </Box>
        )}

        {/* Status stepper */}
        <Box
          style={{
            backgroundColor: '#FFFFFF',
            padding: '24px 20px',
            borderBottom: '8px solid #F8F9FA',
          }}
        >
          <Text fw={700} size="sm" c="#868E96" mb="20px" style={{ letterSpacing: '0.5px' }}>
            ORDER STATUS
          </Text>

          <Box style={{ position: 'relative' }}>
            {STATUS_SEQUENCE.map((status, idx) => {
              const stepState =
                idx < currentIndex ? 'complete' : idx === currentIndex ? 'active' : 'pending';
              const isLast = idx === STATUS_SEQUENCE.length - 1;
              const lineComplete = idx < currentIndex;

              return (
                <Box key={status} style={{ display: 'flex', gap: '16px' }}>
                  {/* Left column: circle + connector line */}
                  <Box
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <StepCircle state={stepState} />
                    {!isLast && (
                      <Box
                        style={{
                          width: '2px',
                          flex: 1,
                          minHeight: '32px',
                          backgroundColor: lineComplete ? '#2F9E44' : '#DEE2E6',
                          margin: '4px 0',
                        }}
                      />
                    )}
                  </Box>

                  {/* Right column: label + description */}
                  <Box style={{ paddingBottom: isLast ? 0 : '24px', paddingTop: '4px' }}>
                    <Text
                      fw={stepState === 'pending' ? 400 : 600}
                      size="sm"
                      style={{
                        color: stepState === 'pending' ? '#868E96' : '#1A1B1E',
                        lineHeight: 1.3,
                      }}
                    >
                      {STEP_META[status].label}
                    </Text>
                    {stepState !== 'pending' && (
                      <Text size="xs" c="#5C6168" mt="2px" style={{ lineHeight: 1.4 }}>
                        {STEP_META[status].description}
                      </Text>
                    )}
                  </Box>
                </Box>
              );
            })}
          </Box>
        </Box>

        {/* Order summary strip */}
        <Box
          style={{
            backgroundColor: '#FFFFFF',
            padding: '16px 20px',
            margin: '0',
            borderBottom: '8px solid #F8F9FA',
          }}
        >
          <Text fw={700} size="sm" c="#868E96" mb="12px" style={{ letterSpacing: '0.5px' }}>
            ORDER DETAILS
          </Text>
          <Stack gap="6px" mb="14px">
            {order.items.map((item) => (
              <Group key={item.id} justify="space-between" align="center">
                <Text size="sm" style={{ color: '#1A1B1E' }}>
                  {item.quantity}× {item.name}
                </Text>
                <Text size="sm" c="#5C6168">₹{(item.price * item.quantity).toFixed(0)}</Text>
              </Group>
            ))}
          </Stack>
          <Box style={{ borderTop: '1px solid #F8F9FA', paddingTop: '12px' }}>
            <Group justify="space-between" align="center">
              <Group gap="8px" align="center">
                <Badge
                  size="xs"
                  style={{
                    backgroundColor: '#F8F9FA',
                    color: '#5C6168',
                    border: '1px solid #E9ECEF',
                    fontWeight: 600,
                  }}
                >
                  {PAYMENT_LABELS[order.paymentMethod]}
                </Badge>
                <Text size="xs" c="#868E96">
                  {order.paymentStatus === 'paid' ? 'Paid' : 'Pay on delivery'}
                </Text>
              </Group>
              <Text fw={700} size="sm" style={{ color: '#1A1B1E' }}>₹{order.total.toFixed(0)}</Text>
            </Group>
          </Box>
        </Box>

        {/* Demo panel */}
        <Box
          style={{
            margin: '16px',
            border: '1px solid #E9ECEF',
            borderRadius: '12px',
            backgroundColor: '#FFFFFF',
          }}
        >
          <UnstyledButton
            onClick={() => setDemoOpen((v) => !v)}
            style={{ width: '100%', padding: '12px 16px' }}
          >
            <Group justify="space-between" align="center">
              <Text fw={600} size="sm" c="#5C6168">
                Real-time Updates — Dev Panel
              </Text>
              <ChevronIcon open={demoOpen} />
            </Group>
          </UnstyledButton>

          {demoOpen && (
            <Box style={{ padding: '0 16px 16px' }}>
              <Text size="xs" c="#868E96" mb="12px">
                Simulates a WebSocket status push from the backend. Also fires a browser notification.
              </Text>
              {order.status === 'delivered' ? (
                <Box
                  style={{
                    padding: '12px',
                    borderRadius: '8px',
                    backgroundColor: '#EBFBEE',
                    border: '1px solid #B2F2BB',
                    textAlign: 'center',
                  }}
                >
                  <Text size="sm" fw={600} style={{ color: '#2B8A3E' }}>
                    Delivered — rate your experience
                  </Text>
                  <Text size="xs" c="#2B8A3E" mt="4px">
                    Rating flow coming in a future story.
                  </Text>
                </Box>
              ) : (
                <Button
                  size="sm"
                  style={{ backgroundColor: '#E8590C', borderRadius: '8px' }}
                  onClick={handleAdvanceStatus}
                >
                  Simulate: advance to "{nextStatus ? STEP_META[nextStatus].label : ''}"
                </Button>
              )}
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}
