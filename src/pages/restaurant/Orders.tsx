import { useState } from 'react';
import { Box, Text, Group, Stack, Badge, Button, UnstyledButton } from '@mantine/core';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import {
  updatePrepStatus,
  updatePaymentStatus,
  cancelOrder,
  markOrderSeen,
  type PrepStatus,
  type RestaurantOrder,
  type RestaurantPaymentStatus,
} from '@/features/restaurantOrders/restaurantOrdersSlice';
import { useNotifications } from '@/hooks/useNotifications';
import { useRestaurantOrderStream } from '@/hooks/useRestaurantOrderStream';
import { patchPrepStatus, patchPaymentStatus, postCancelOrder } from '@/services/restaurantOrdersApi';

const PREP_STATUS_LABELS: Record<PrepStatus, string> = {
  received: 'Received',
  preparing: 'Preparing',
  ready_for_pickup: 'Ready for Pickup',
};

const PREP_STATUS_COLORS: Record<PrepStatus, string> = {
  received: '#1971C2',
  preparing: '#F59F00',
  ready_for_pickup: '#2F9E44',
};

const PAYMENT_STATUS_LABELS: Record<RestaurantPaymentStatus, string> = {
  paid: 'Paid',
  pending_cod: 'Cash on Delivery',
  refund_requested: 'Refund Requested',
  refund_processing: 'Refund Processing',
  refunded: 'Refunded',
};

const PAYMENT_STATUS_COLORS: Record<RestaurantPaymentStatus, string> = {
  paid: '#2F9E44',
  pending_cod: '#F59F00',
  refund_requested: '#F59F00',
  refund_processing: '#F59F00',
  refunded: '#E03131',
};

const PAYMENT_STATUS_BG: Record<RestaurantPaymentStatus, string> = {
  paid: '#EBFBEE',
  pending_cod: '#FFF9DB',
  refund_requested: '#FFF9DB',
  refund_processing: '#FFF9DB',
  refunded: '#FFF5F5',
};

const PAYMENT_STATUS_SEQUENCE: RestaurantPaymentStatus[] = [
  'pending_cod',
  'paid',
  'refund_requested',
  'refund_processing',
  'refunded',
];

function nextPaymentStatus(current: RestaurantPaymentStatus): RestaurantPaymentStatus | null {
  const idx = PAYMENT_STATUS_SEQUENCE.indexOf(current);
  if (idx === -1 || idx === PAYMENT_STATUS_SEQUENCE.length - 1) return null;
  return PAYMENT_STATUS_SEQUENCE[idx + 1];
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
      <path d="M6 9l6 6 6-6" stroke="#868E96" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const STATUS_PRIORITY: Record<PrepStatus, number> = {
  received: 0,
  preparing: 1,
  ready_for_pickup: 2,
};

const NEXT_STATUS: Partial<Record<PrepStatus, PrepStatus>> = {
  received: 'preparing',
  preparing: 'ready_for_pickup',
};

const ACTION_LABELS: Partial<Record<PrepStatus, string>> = {
  received: 'Start Preparing',
  preparing: 'Mark Ready for Pickup',
};

const ACTION_BG: Partial<Record<PrepStatus, string>> = {
  received: '#E8590C',
  preparing: '#2B8A3E',
};

const NOTIF: Record<string, { title: string; body: (id: string) => string }> = {
  preparing: {
    title: 'Preparing your order',
    body: (id) => `Restaurant is now preparing order ${id}.`,
  },
  ready_for_pickup: {
    title: 'Order ready for pickup',
    body: (id) => `Order ${id} is ready. Rider will collect shortly.`,
  },
};

function formatRelative(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  return `${Math.floor(mins / 60)}h ago`;
}

export function RestaurantOrders() {
  const dispatch = useAppDispatch();
  const { notify } = useNotifications();
  const orders = useAppSelector((s) => s.restaurantOrders.orders);
  useRestaurantOrderStream();
  const [demoOpenId, setDemoOpenId] = useState<string | null>(null);
  const [cancelDemoOpenId, setCancelDemoOpenId] = useState<string | null>(null);

  const sortedOrders = [...orders].sort((a, b) => {
    if (a.orderStatus === 'canceled' && b.orderStatus !== 'canceled') return 1;
    if (a.orderStatus !== 'canceled' && b.orderStatus === 'canceled') return -1;
    const statusDiff = STATUS_PRIORITY[a.prepStatus] - STATUS_PRIORITY[b.prepStatus];
    if (statusDiff !== 0) return statusDiff;
    return new Date(a.placedAt).getTime() - new Date(b.placedAt).getTime();
  });

  const activeCount = orders.filter(
    (o) => o.orderStatus === 'active' && o.prepStatus !== 'ready_for_pickup',
  ).length;

  function handleAdvance(order: RestaurantOrder) {
    const nextStatus = NEXT_STATUS[order.prepStatus];
    if (!nextStatus) return;
    dispatch(updatePrepStatus({ orderId: order.id, status: nextStatus }));
    if (order.isNew) dispatch(markOrderSeen(order.id));
    const msg = NOTIF[nextStatus];
    notify(msg.title, msg.body(order.id), { orderId: order.id });
    patchPrepStatus(order.id, nextStatus).catch(() => {});
  }

  function handleAdvancePayment(order: RestaurantOrder) {
    const next = nextPaymentStatus(order.paymentStatus);
    if (!next) return;
    dispatch(updatePaymentStatus({ orderId: order.id, status: next }));
    patchPaymentStatus(order.id, next).catch(() => {});
  }

  function handleCancelOrder(order: RestaurantOrder) {
    const reason = 'Simulated ops cancellation';
    dispatch(cancelOrder({ orderId: order.id, reason }));
    notify(
      'Order canceled by Operations',
      `Order ${order.id} has been canceled by operations. No further preparation needed.`,
      { orderId: order.id },
    );
    postCancelOrder(order.id, reason).catch(() => {});
  }

  return (
    <Box>
      <style>{`
        @keyframes qp-pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.55; }
        }
      `}</style>
      <Group align="center" gap="sm" mb="lg">
        <Text fw={700} style={{ fontSize: '22px', color: '#1A1B1E' }}>
          Incoming Orders
        </Text>
        {activeCount > 0 && (
          <Box
            style={{
              backgroundColor: '#E8590C',
              borderRadius: '999px',
              padding: '2px 12px',
            }}
          >
            <Text style={{ color: '#FFFFFF', fontSize: '12px', fontWeight: 700 }}>
              {activeCount} active
            </Text>
          </Box>
        )}
      </Group>

      {sortedOrders.length === 0 ? (
        <Box
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '12px',
            border: '1px solid #E9ECEF',
            padding: '48px 24px',
            textAlign: 'center',
          }}
        >
          <Text size="lg" fw={600} c="#1A1B1E" mb="xs">
            No orders yet
          </Text>
          <Text size="sm" c="#868E96">
            New orders will appear here automatically.
          </Text>
        </Box>
      ) : (
        <Stack gap="16px">
          {sortedOrders.map((order) => {
            const isCanceled = order.orderStatus === 'canceled';
            const nextStatus = isCanceled ? undefined : NEXT_STATUS[order.prepStatus];
            const statusColor = PREP_STATUS_COLORS[order.prepStatus];
            const payColor = PAYMENT_STATUS_COLORS[order.paymentStatus];
            const payBg = PAYMENT_STATUS_BG[order.paymentStatus];
            const payLabel = PAYMENT_STATUS_LABELS[order.paymentStatus];
            const itemsSubtotal = order.total - order.deliveryFee;
            const demoOpen = demoOpenId === order.id;
            const cancelDemoOpen = cancelDemoOpenId === order.id;
            const nextPayStatus = nextPaymentStatus(order.paymentStatus);

            return (
              <Box
                key={order.id}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '12px',
                  border: isCanceled
                    ? '1px solid rgba(224,49,49,0.3)'
                    : order.isNew
                      ? '1px solid #E8590C'
                      : '1px solid #E9ECEF',
                  boxShadow: order.isNew
                    ? '0 2px 12px rgba(232, 89, 12, 0.18)'
                    : '0 2px 8px rgba(26, 27, 30, 0.08)',
                  overflow: 'hidden',
                }}
              >
                {/* Card header */}
                <Box
                  style={{
                    padding: '14px 20px',
                    backgroundColor: isCanceled ? '#FFF5F5' : '#FAFAF8',
                    borderBottom: '1px solid #F1F3F5',
                  }}
                >
                  <Group justify="space-between" align="flex-start">
                    <Box>
                      <Group gap="sm" align="center" mb="2px">
                        <Text
                          fw={700}
                          size="sm"
                          style={{
                            color: isCanceled ? '#868E96' : '#1A1B1E',
                            letterSpacing: '0.4px',
                            textDecoration: isCanceled ? 'line-through' : 'none',
                          }}
                        >
                          {order.id}
                        </Text>
                        <Text size="xs" c="#868E96">
                          {formatRelative(order.placedAt)}
                        </Text>
                      </Group>
                      <Text fw={600} size="sm" style={{ color: isCanceled ? '#5C6168' : '#1A1B1E' }}>
                        {order.customerName}
                      </Text>
                      <Text size="xs" c="#868E96">
                        {order.customerPhone}
                      </Text>
                      {isCanceled && order.cancelReason && (
                        <Text size="xs" style={{ color: '#E03131' }} mt="4px">
                          Reason: {order.cancelReason}
                          {order.canceledAt && ` · ${formatRelative(order.canceledAt)}`}
                        </Text>
                      )}
                    </Box>
                    <Group gap="6px" align="center" style={{ flexShrink: 0 }}>
                      {!isCanceled && order.isNew && (
                        <Badge
                          size="sm"
                          style={{
                            backgroundColor: '#E8590C',
                            color: '#FFFFFF',
                            border: 'none',
                            fontWeight: 700,
                            animation: 'qp-pulse 1.4s ease-in-out infinite',
                          }}
                        >
                          NEW
                        </Badge>
                      )}
                      {isCanceled ? (
                        <Badge
                          size="sm"
                          style={{
                            backgroundColor: '#E03131',
                            color: '#FFFFFF',
                            border: 'none',
                            fontWeight: 600,
                          }}
                        >
                          Canceled by Operations
                        </Badge>
                      ) : (
                        <Badge
                          size="sm"
                          style={{
                            backgroundColor: statusColor + '1A',
                            color: statusColor,
                            border: `1px solid ${statusColor}40`,
                            fontWeight: 600,
                          }}
                        >
                          {PREP_STATUS_LABELS[order.prepStatus]}
                        </Badge>
                      )}
                    </Group>
                  </Group>
                </Box>

                {/* Items */}
                <Box
                  style={{
                    padding: '14px 20px',
                    borderBottom: '1px solid #F1F3F5',
                    opacity: isCanceled ? 0.6 : 1,
                  }}
                >
                  <Stack gap="8px">
                    {order.items.map((item, i) => (
                      <Group key={i} justify="space-between" align="center">
                        <Group gap="8px" align="center">
                          <Box
                            style={{
                              minWidth: '22px',
                              height: '22px',
                              borderRadius: '4px',
                              backgroundColor: isCanceled ? '#F1F3F5' : '#FFF4E6',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <Text
                              style={{
                                color: isCanceled ? '#868E96' : '#E8590C',
                                fontSize: '11px',
                                fontWeight: 700,
                              }}
                            >
                              {item.quantity}
                            </Text>
                          </Box>
                          <Text size="sm" style={{ color: '#1A1B1E' }}>
                            {item.name}
                          </Text>
                        </Group>
                        <Text size="sm" c="#5C6168">
                          ₹{(item.price * item.quantity).toFixed(0)}
                        </Text>
                      </Group>
                    ))}
                  </Stack>
                </Box>

                {/* Footer: total + payment + action */}
                <Box style={{ padding: '14px 20px 0' }}>
                  <Group justify="space-between" align="center">
                    {/* Left: total + payment badge */}
                    <Box>
                      <Group gap="6px" align="baseline" mb="6px">
                        <Text
                          fw={700}
                          size="md"
                          style={{ color: isCanceled ? '#868E96' : '#1A1B1E' }}
                        >
                          ₹{itemsSubtotal}
                        </Text>
                        <Text size="xs" c="#868E96">
                          + ₹{order.deliveryFee} delivery
                        </Text>
                      </Group>
                      <Box
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          backgroundColor: payBg,
                          borderRadius: '999px',
                          padding: '3px 10px',
                          border:
                            order.paymentStatus === 'refunded'
                              ? `1px solid ${payColor}40`
                              : 'none',
                        }}
                      >
                        <Box
                          style={{
                            width: '6px',
                            height: '6px',
                            borderRadius: '50%',
                            backgroundColor: payColor,
                            flexShrink: 0,
                          }}
                        />
                        <Text size="xs" fw={600} style={{ color: payColor }}>
                          {order.paymentStatus === 'paid'
                            ? `Paid · ${order.paymentMethod.toUpperCase()}`
                            : payLabel}
                        </Text>
                      </Box>
                    </Box>

                    {/* Right: action button or canceled indicator */}
                    <Box style={{ textAlign: 'right' }}>
                      {isCanceled ? (
                        <Box
                          style={{
                            height: '44px',
                            borderRadius: '12px',
                            backgroundColor: '#FFF5F5',
                            border: '1px solid rgba(224,49,49,0.3)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '0 20px',
                            minWidth: '170px',
                          }}
                        >
                          <Text size="sm" fw={600} style={{ color: '#E03131' }}>
                            Order Canceled
                          </Text>
                        </Box>
                      ) : nextStatus ? (
                        <Button
                          style={{
                            height: '44px',
                            borderRadius: '12px',
                            backgroundColor: ACTION_BG[order.prepStatus],
                            fontSize: '13px',
                            fontWeight: 600,
                            minWidth: '170px',
                          }}
                          onClick={() => handleAdvance(order)}
                        >
                          {ACTION_LABELS[order.prepStatus]}
                        </Button>
                      ) : (
                        <Box
                          style={{
                            height: '44px',
                            borderRadius: '12px',
                            backgroundColor: '#F1F3F5',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '0 20px',
                            minWidth: '170px',
                          }}
                        >
                          <Text size="sm" fw={600} c="#868E96">
                            Awaiting Rider
                          </Text>
                        </Box>
                      )}
                      {!isCanceled && order.prepStatus === 'ready_for_pickup' && (
                        <Text size="xs" style={{ color: '#2B8A3E', marginTop: '4px' }}>
                          Rider notified
                        </Text>
                      )}
                    </Box>
                  </Group>
                </Box>

                {/* Payment status dev panel */}
                <Box style={{ borderTop: '1px solid #F1F3F5', margin: '0 20px' }}>
                  <UnstyledButton
                    onClick={() => setDemoOpenId(demoOpen ? null : order.id)}
                    style={{ width: '100%', padding: '10px 0' }}
                  >
                    <Group justify="space-between" align="center">
                      <Text size="xs" fw={600} c="#868E96">
                        Payment Status — Dev Panel
                      </Text>
                      <ChevronIcon open={demoOpen} />
                    </Group>
                  </UnstyledButton>

                  {demoOpen && (
                    <Box style={{ paddingBottom: '14px' }}>
                      <Text size="xs" c="#868E96" mb="10px">
                        Simulates a WebSocket push from ops (e.g. refund initiated).
                      </Text>
                      {nextPayStatus ? (
                        <Button
                          size="xs"
                          style={{
                            backgroundColor:
                              nextPayStatus === 'refund_requested' ||
                              nextPayStatus === 'refund_processing' ||
                              nextPayStatus === 'refunded'
                                ? '#E03131'
                                : '#E8590C',
                            borderRadius: '8px',
                          }}
                          onClick={() => handleAdvancePayment(order)}
                        >
                          Simulate: set to &ldquo;{PAYMENT_STATUS_LABELS[nextPayStatus]}&rdquo;
                        </Button>
                      ) : (
                        <Text size="xs" c="#2B8A3E" fw={500}>
                          Payment cycle complete — no further states.
                        </Text>
                      )}
                    </Box>
                  )}
                </Box>

                {/* Cancellation dev panel */}
                <Box style={{ borderTop: '1px solid #F1F3F5', margin: '0 20px' }}>
                  {isCanceled ? (
                    <Box style={{ padding: '10px 0 14px' }}>
                      <Text size="xs" fw={600} style={{ color: '#E03131' }}>
                        Order has been canceled — no further actions.
                      </Text>
                    </Box>
                  ) : (
                    <>
                      <UnstyledButton
                        onClick={() => setCancelDemoOpenId(cancelDemoOpen ? null : order.id)}
                        style={{ width: '100%', padding: '10px 0' }}
                      >
                        <Group justify="space-between" align="center">
                          <Text size="xs" fw={600} c="#868E96">
                            Cancellation — Dev Panel
                          </Text>
                          <ChevronIcon open={cancelDemoOpen} />
                        </Group>
                      </UnstyledButton>

                      {cancelDemoOpen && (
                        <Box style={{ paddingBottom: '14px' }}>
                          <Text size="xs" c="#868E96" mb="10px">
                            Simulates a WebSocket push from ops (e.g. customer requested cancellation).
                          </Text>
                          <Button
                            size="xs"
                            style={{ backgroundColor: '#E03131', borderRadius: '8px' }}
                            onClick={() => handleCancelOrder(order)}
                          >
                            Simulate: Ops cancels this order
                          </Button>
                        </Box>
                      )}
                    </>
                  )}
                </Box>
              </Box>
            );
          })}
        </Stack>
      )}
    </Box>
  );
}
