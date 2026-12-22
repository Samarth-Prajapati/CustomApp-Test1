import { Box, Text, Group, Stack, Badge } from '@mantine/core';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useAppSelector } from '@/hooks/redux';
import { useRiderLocationStream } from '@/hooks/useRiderLocationStream';

const STATUS_COLORS: Record<string, string> = {
  assigned: '#1971C2',
  pickup_confirmed: '#F59F00',
  en_route: '#E8590C',
  delivered: '#2F9E44',
};

const STATUS_LABELS: Record<string, string> = {
  assigned: 'Assigned',
  pickup_confirmed: 'Pickup Confirmed',
  en_route: 'En Route',
  delivered: 'Delivered',
};

function riderMarkerIcon(orderId: string) {
  const color = '#E8590C';
  return L.divIcon({
    className: '',
    html: `<div style="width:16px;height:16px;border-radius:50%;background:${color};border:2px solid #FFFFFF;box-shadow:0 0 0 3px rgba(232,89,12,0.25)" title="${orderId}"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });
}

function formatTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const secs = Math.floor(diff / 1000);
  if (secs < 60) return `${secs}s ago`;
  return `${Math.floor(secs / 60)}m ago`;
}

function OrderStreamSubscriber({ orderId }: { orderId: string }) {
  useRiderLocationStream(orderId);
  return null;
}

export function AdminRiders() {
  const orders = useAppSelector((s) => s.orders.assigned);
  const positions = useAppSelector((s) => s.riderLocation.positions);

  const activeOrders = orders.filter((o) => o.status !== 'delivered');

  const mapCenter: [number, number] = [18.5204, 73.8567];

  return (
    <Box style={{ display: 'flex', height: '100%', gap: '0' }}>
      {/* Subscribe to location streams for all active orders */}
      {activeOrders.map((o) => (
        <OrderStreamSubscriber key={o.id} orderId={o.id} />
      ))}

      {/* Map panel */}
      <Box style={{ flex: 1, position: 'relative', minHeight: '500px' }}>
        <MapContainer
          center={mapCenter}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
          zoomControl
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />
          {activeOrders.map((order) => {
            const pos = positions[order.id];
            if (!pos) return null;
            return (
              <Marker
                key={order.id}
                position={[pos.lat, pos.lng]}
                icon={riderMarkerIcon(order.id)}
              >
                <Popup>
                  <Box style={{ minWidth: '160px' }}>
                    <Text size="xs" fw={700} style={{ color: '#1A1B1E' }}>
                      {order.id}
                    </Text>
                    <Text size="xs" c="#5C6168">
                      {order.restaurantName} → {order.customerArea}
                    </Text>
                    <Text size="xs" c="#868E96" mt="4px">
                      Updated {formatTime(pos.updatedAt)}
                    </Text>
                  </Box>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>

        {/* Map title overlay */}
        <Box
          style={{
            position: 'absolute',
            top: '12px',
            left: '50px',
            zIndex: 1000,
            backgroundColor: '#FFFFFF',
            borderRadius: '8px',
            padding: '6px 12px',
            boxShadow: '0 2px 8px rgba(26,27,30,0.16)',
          }}
        >
          <Text size="xs" fw={600} style={{ color: '#1A1B1E' }}>
            Live Rider Map · Pune
          </Text>
        </Box>
      </Box>

      {/* List panel */}
      <Box
        style={{
          width: '300px',
          flexShrink: 0,
          backgroundColor: '#FFFFFF',
          borderLeft: '1px solid #E9ECEF',
          overflowY: 'auto',
        }}
      >
        <Box style={{ padding: '16px', borderBottom: '1px solid #E9ECEF' }}>
          <Group justify="space-between" align="center">
            <Text fw={700} size="sm" style={{ color: '#1A1B1E' }}>
              Active Riders
            </Text>
            <Box
              style={{
                backgroundColor: '#E8590C',
                borderRadius: '999px',
                padding: '2px 10px',
              }}
            >
              <Text size="xs" fw={700} style={{ color: '#FFFFFF' }}>
                {activeOrders.length}
              </Text>
            </Box>
          </Group>
        </Box>

        <Stack gap={0}>
          {activeOrders.length === 0 ? (
            <Box style={{ padding: '32px 16px', textAlign: 'center' }}>
              <Text size="sm" c="#868E96">
                No active riders right now.
              </Text>
            </Box>
          ) : (
            activeOrders.map((order) => {
              const pos = positions[order.id];
              const statusColor = STATUS_COLORS[order.status] ?? '#868E96';

              return (
                <Box
                  key={order.id}
                  style={{
                    padding: '14px 16px',
                    borderBottom: '1px solid #F1F3F5',
                    borderLeft: `3px solid ${statusColor}`,
                  }}
                >
                  <Group justify="space-between" align="flex-start" mb="4px">
                    <Text fw={700} size="sm" style={{ color: '#1A1B1E' }}>
                      {order.id}
                    </Text>
                    <Badge
                      size="xs"
                      style={{
                        backgroundColor: statusColor + '20',
                        color: statusColor,
                        border: `1px solid ${statusColor}40`,
                        fontWeight: 600,
                      }}
                    >
                      {STATUS_LABELS[order.status] ?? order.status}
                    </Badge>
                  </Group>
                  <Text size="xs" c="#5C6168" mb="2px">
                    {order.restaurantName} → {order.customerArea}
                  </Text>
                  <Text size="xs" fw={500} style={{ color: '#E8590C' }}>
                    ₹{order.estimatedEarnings} · {order.distanceKm} km
                  </Text>
                  {pos ? (
                    <Text size="xs" c="#868E96" mt="4px">
                      Last seen {formatTime(pos.updatedAt)} · {pos.lat.toFixed(4)},{' '}
                      {pos.lng.toFixed(4)}
                    </Text>
                  ) : (
                    <Text size="xs" c="#868E96" mt="4px">
                      Awaiting first location fix…
                    </Text>
                  )}
                </Box>
              );
            })
          )}
        </Stack>
      </Box>
    </Box>
  );
}
