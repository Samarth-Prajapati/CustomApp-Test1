import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Title, Text, Button, Group, Stack, Badge, UnstyledButton, Alert } from '@mantine/core';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { enqueue } from '@/features/offlineQueue/offlineQueueSlice';
import { syncQueue } from '@/features/offlineQueue/offlineQueueSlice';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { useRiderAssignments } from '@/hooks/useRiderAssignments';
import type { Order } from '@/features/orders/ordersSlice';

const STATUS_LABELS: Record<Order['status'], string> = {
  assigned: 'Assigned',
  pickup_confirmed: 'Pickup Confirmed',
  en_route: 'En Route',
  delivered: 'Delivered',
};

const STATUS_COLORS: Record<Order['status'], string> = {
  assigned: '#1971C2',
  pickup_confirmed: '#F59F00',
  en_route: '#E8590C',
  delivered: '#2F9E44',
};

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

function ChevronRightIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path
        d="M9 18l6-6-6-6"
        stroke="#868E96"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function formatRelative(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const secs = Math.floor(diff / 1000);
  if (secs < 60) return `${secs}s ago`;
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins}m ago`;
  return `${Math.floor(mins / 60)}h ago`;
}

export function RiderDeliveries() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isOnline } = useNetworkStatus();
  const orders = useAppSelector((s) => s.orders.assigned);
  const queue = useAppSelector((s) => s.offlineQueue.queue);
  const isSyncing = useAppSelector((s) => s.offlineQueue.isSyncing);
  const [syncOpen, setSyncOpen] = useState(false);
  const { newOrder, clearNewOrder } = useRiderAssignments();

  function queueStatusUpdate() {
    dispatch(
      enqueue({
        id: `status-${Date.now()}`,
        type: 'DELIVERY_STATUS',
        payload: { orderId: 'ORD-4821', status: 'pickup_confirmed', updatedAt: new Date().toISOString() },
        queuedAt: new Date().toISOString(),
      }),
    );
  }

  function queueLocationUpdate() {
    dispatch(
      enqueue({
        id: `loc-${Date.now()}`,
        type: 'LOCATION',
        payload: {
          lat: 18.5204 + Math.random() * 0.01,
          lng: 73.8567 + Math.random() * 0.01,
          timestamp: new Date().toISOString(),
        },
        queuedAt: new Date().toISOString(),
      }),
    );
  }

  function manualSync() {
    if (isOnline && !isSyncing) dispatch(syncQueue());
  }

  const activeOrders = orders.filter((o) => o.status !== 'delivered');

  return (
    <Box p="md">
      <Title order={2} mb={4}>
        Deliveries
      </Title>
      <Text c="dimmed" size="sm" mb="lg">
        {activeOrders.length > 0
          ? `${activeOrders.length} active assignment${activeOrders.length !== 1 ? 's' : ''}`
          : 'No active assignments right now.'}
      </Text>

      {newOrder && (
        <Alert
          mb="md"
          withCloseButton
          onClose={clearNewOrder}
          style={{
            backgroundColor: '#FFF4E6',
            border: '1px solid #E8590C40',
            borderRadius: '12px',
          }}
          styles={{
            title: { color: '#E8590C', fontWeight: 700, fontSize: '14px' },
            closeButton: { color: '#E8590C' },
          }}
          title="New delivery assignment"
        >
          <Stack gap="6px">
            <Group gap="xs" align="center">
              <Text size="sm" fw={700} style={{ color: '#1A1B1E' }}>
                {newOrder.restaurantName}
              </Text>
              <Text size="xs" c="#868E96">
                {newOrder.id}
              </Text>
            </Group>
            <Group gap="lg">
              <Box>
                <Text size="xs" c="#868E96">
                  Deliver to
                </Text>
                <Text size="sm" fw={500} style={{ color: '#1A1B1E' }}>
                  {newOrder.customerArea}
                </Text>
              </Box>
              <Box>
                <Text size="xs" c="#868E96">
                  Distance
                </Text>
                <Text size="sm" fw={500} style={{ color: '#1A1B1E' }}>
                  {newOrder.distanceKm} km
                </Text>
              </Box>
              <Box>
                <Text size="xs" c="#868E96">
                  Earnings
                </Text>
                <Text size="sm" fw={700} style={{ color: '#E8590C' }}>
                  ₹{newOrder.estimatedEarnings}
                </Text>
              </Box>
            </Group>
            <Text size="xs" c="#5C6168">
              {newOrder.items.join(' · ')}
            </Text>
            <Button
              size="xs"
              mt={4}
              onClick={() => {
                clearNewOrder();
                navigate(`/rider/deliveries/${newOrder.id}`);
              }}
              style={{
                backgroundColor: '#E8590C',
                borderRadius: '8px',
                alignSelf: 'flex-start',
              }}
            >
              View details
            </Button>
          </Stack>
        </Alert>
      )}

      {/* Order cards */}
      <Stack gap="12px" mb="lg">
        {orders.map((order) => (
          <UnstyledButton
            key={order.id}
            onClick={() => navigate(`/rider/deliveries/${order.id}`)}
            style={{ width: '100%' }}
          >
            <Box
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '12px',
                border: '1px solid #E9ECEF',
                boxShadow: '0 2px 8px rgba(26,27,30,0.08)',
                overflow: 'hidden',
              }}
            >
              <Box
                style={{
                  borderLeft: `4px solid ${STATUS_COLORS[order.status]}`,
                  padding: '14px 16px',
                }}
              >
                <Group justify="space-between" align="flex-start" mb="8px">
                  <Box>
                    <Text fw={700} size="sm" style={{ color: '#1A1B1E' }}>
                      {order.restaurantName}
                    </Text>
                    <Text size="xs" c="#868E96">
                      {order.id}
                    </Text>
                  </Box>
                  <Group gap="6px" align="center">
                    <Badge
                      size="xs"
                      style={{
                        backgroundColor: STATUS_COLORS[order.status] + '20',
                        color: STATUS_COLORS[order.status],
                        border: `1px solid ${STATUS_COLORS[order.status]}40`,
                        fontWeight: 600,
                      }}
                    >
                      {STATUS_LABELS[order.status]}
                    </Badge>
                    <ChevronRightIcon />
                  </Group>
                </Group>

                <Group gap="lg" align="center">
                  <Box>
                    <Text size="xs" c="#868E96">
                      To
                    </Text>
                    <Text size="sm" fw={500} style={{ color: '#1A1B1E' }}>
                      {order.customerArea}
                    </Text>
                  </Box>
                  <Box>
                    <Text size="xs" c="#868E96">
                      Distance
                    </Text>
                    <Text size="sm" fw={500} style={{ color: '#1A1B1E' }}>
                      {order.distanceKm} km
                    </Text>
                  </Box>
                  <Box>
                    <Text size="xs" c="#868E96">
                      Earnings
                    </Text>
                    <Text size="sm" fw={700} style={{ color: '#E8590C' }}>
                      ₹{order.estimatedEarnings}
                    </Text>
                  </Box>
                </Group>
              </Box>
            </Box>
          </UnstyledButton>
        ))}
      </Stack>

      {/* Offline sync demo — collapsible */}
      <Box
        style={{
          border: '1px solid #E9ECEF',
          borderRadius: '12px',
          backgroundColor: '#FFFFFF',
        }}
      >
        <UnstyledButton
          onClick={() => setSyncOpen((v) => !v)}
          style={{ width: '100%', padding: '12px 16px' }}
        >
          <Group justify="space-between" align="center">
            <Text fw={600} size="sm" c="#5C6168">
              Offline Sync — Dev Panel
              {queue.length > 0 && (
                <Box
                  component="span"
                  style={{
                    marginLeft: '8px',
                    backgroundColor: '#F59F00',
                    color: '#FFFFFF',
                    borderRadius: '999px',
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '1px 7px',
                  }}
                >
                  {queue.length}
                </Box>
              )}
            </Text>
            <ChevronIcon open={syncOpen} />
          </Group>
        </UnstyledButton>

        {syncOpen && (
          <Box style={{ padding: '0 16px 16px' }}>
            <Text size="xs" c="#868E96" mb="md">
              Go offline in DevTools, queue updates below, then go back online to watch them auto-sync.
            </Text>

            <Group gap="sm" mb="md">
              <Button
                size="sm"
                variant="light"
                color="orange"
                onClick={queueStatusUpdate}
                style={{ borderRadius: '8px' }}
              >
                Queue status update
              </Button>
              <Button
                size="sm"
                variant="light"
                color="blue"
                onClick={queueLocationUpdate}
                style={{ borderRadius: '8px' }}
              >
                Queue location update
              </Button>
              {isOnline && queue.length > 0 && (
                <Button
                  size="sm"
                  variant="filled"
                  style={{ backgroundColor: '#E8590C', borderRadius: '8px' }}
                  onClick={manualSync}
                  loading={isSyncing}
                >
                  Sync now
                </Button>
              )}
            </Group>

            {queue.length === 0 ? (
              <Text size="xs" c="#868E96">
                No pending updates — queue is empty.
              </Text>
            ) : (
              <Stack gap="xs">
                <Text size="xs" fw={600} c="#5C6168">
                  Pending ({queue.length})
                </Text>
                {queue.map((item) => (
                  <Box
                    key={item.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 10px',
                      backgroundColor: '#F8F9FA',
                      borderRadius: '8px',
                      border: '1px solid #E9ECEF',
                    }}
                  >
                    <Group gap="xs" align="center">
                      <Badge
                        size="xs"
                        variant="light"
                        color={item.type === 'DELIVERY_STATUS' ? 'orange' : 'blue'}
                        radius="sm"
                      >
                        {item.type === 'DELIVERY_STATUS' ? 'Status' : 'Location'}
                      </Badge>
                      <Text size="xs" c="#5C6168">
                        {formatRelative(item.queuedAt)}
                      </Text>
                    </Group>
                    {item.retries > 0 && (
                      <Text size="xs" c="#E03131">
                        {item.retries} retry
                      </Text>
                    )}
                  </Box>
                ))}
              </Stack>
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
}
