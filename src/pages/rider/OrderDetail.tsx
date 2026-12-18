import { useParams, useNavigate } from 'react-router-dom';
import { Box, Text, Button, Group, Stack, Badge, UnstyledButton } from '@mantine/core';
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect } from 'react';
import { useAppSelector } from '@/hooks/redux';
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

function pickupIcon() {
  return L.divIcon({
    className: '',
    html: `<svg width="32" height="40" viewBox="0 0 32 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M16 0C7.163 0 0 7.163 0 16c0 10 16 24 16 24s16-14 16-24C32 7.163 24.837 0 16 0z" fill="#E8590C"/>
      <circle cx="16" cy="16" r="7" fill="white"/>
      <circle cx="16" cy="16" r="4" fill="#E8590C"/>
    </svg>`,
    iconSize: [32, 40],
    iconAnchor: [16, 40],
  });
}

function dropoffIcon() {
  return L.divIcon({
    className: '',
    html: `<svg width="32" height="40" viewBox="0 0 32 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M16 0C7.163 0 0 7.163 0 16c0 10 16 24 16 24s16-14 16-24C32 7.163 24.837 0 16 0z" fill="#2F9E44"/>
      <circle cx="16" cy="16" r="7" fill="white"/>
      <circle cx="16" cy="16" r="4" fill="#2F9E44"/>
    </svg>`,
    iconSize: [32, 40],
    iconAnchor: [16, 40],
  });
}

function FitBounds({ pickup, dropoff }: { pickup: [number, number]; dropoff: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.fitBounds([pickup, dropoff], { padding: [48, 48] });
  }, [map, pickup, dropoff]);
  return null;
}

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

function NavIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function RiderOrderDetail() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const order = useAppSelector((s) => s.orders.assigned.find((o) => o.id === orderId));

  if (!order) {
    return (
      <Box p="md">
        <Text c="dimmed">Order not found.</Text>
        <Button mt="md" variant="subtle" onClick={() => navigate('/rider/deliveries')}>
          Back to deliveries
        </Button>
      </Box>
    );
  }

  const pickupLatLng: [number, number] = [order.pickup.lat, order.pickup.lng];
  const dropoffLatLng: [number, number] = [order.dropoff.lat, order.dropoff.lng];
  const center: [number, number] = [
    (order.pickup.lat + order.dropoff.lat) / 2,
    (order.pickup.lng + order.dropoff.lng) / 2,
  ];

  function openGoogleMaps(lat: number, lng: number) {
    window.open(
      `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
      '_blank',
      'noopener,noreferrer',
    );
  }

  return (
    <Box style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <Box
        style={{
          padding: '12px 16px',
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #E9ECEF',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          flexShrink: 0,
        }}
      >
        <UnstyledButton
          onClick={() => navigate('/rider/deliveries')}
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
          <Text size="xs" c="#868E96">
            {order.id}
          </Text>
        </Box>
        <Badge
          size="sm"
          style={{
            backgroundColor: STATUS_COLORS[order.status] + '20',
            color: STATUS_COLORS[order.status],
            border: `1px solid ${STATUS_COLORS[order.status]}40`,
            fontWeight: 600,
          }}
        >
          {STATUS_LABELS[order.status]}
        </Badge>
      </Box>

      {/* Map */}
      <Box style={{ height: '300px', flexShrink: 0, position: 'relative' }}>
        <MapContainer
          center={center}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
          zoomControl={false}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />
          <Marker position={pickupLatLng} icon={pickupIcon()} />
          <Marker position={dropoffLatLng} icon={dropoffIcon()} />
          <Polyline
            positions={[pickupLatLng, dropoffLatLng]}
            pathOptions={{ color: '#E8590C', weight: 3, dashArray: '8 6', opacity: 0.75 }}
          />
          <FitBounds pickup={pickupLatLng} dropoff={dropoffLatLng} />
        </MapContainer>

        {/* Map legend */}
        <Box
          style={{
            position: 'absolute',
            bottom: '12px',
            right: '12px',
            backgroundColor: '#FFFFFF',
            borderRadius: '8px',
            padding: '6px 10px',
            boxShadow: '0 2px 8px rgba(26,27,30,0.16)',
            zIndex: 1000,
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
          }}
        >
          <Group gap="6px" align="center">
            <Box
              style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#E8590C' }}
            />
            <Text size="xs" fw={500} c="#1A1B1E">
              Pickup
            </Text>
          </Group>
          <Group gap="6px" align="center">
            <Box
              style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#2F9E44' }}
            />
            <Text size="xs" fw={500} c="#1A1B1E">
              Drop-off
            </Text>
          </Group>
        </Box>
      </Box>

      {/* Order details */}
      <Box style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
        <Stack gap="12px">
          {/* Earnings + distance row */}
          <Box
            style={{
              display: 'flex',
              gap: '12px',
            }}
          >
            <Box
              style={{
                flex: 1,
                backgroundColor: '#FFF4E6',
                borderRadius: '12px',
                padding: '12px',
                textAlign: 'center',
              }}
            >
              <Text size="xs" c="#868E96" mb={2}>
                Earnings
              </Text>
              <Text fw={700} size="lg" style={{ color: '#E8590C' }}>
                ₹{order.estimatedEarnings}
              </Text>
            </Box>
            <Box
              style={{
                flex: 1,
                backgroundColor: '#F8F9FA',
                borderRadius: '12px',
                padding: '12px',
                textAlign: 'center',
              }}
            >
              <Text size="xs" c="#868E96" mb={2}>
                Distance
              </Text>
              <Text fw={700} size="lg" style={{ color: '#1A1B1E' }}>
                {order.distanceKm} km
              </Text>
            </Box>
          </Box>

          {/* Pickup location card */}
          <Box
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              border: '1px solid #E9ECEF',
              overflow: 'hidden',
            }}
          >
            <Box
              style={{
                borderLeft: '4px solid #E8590C',
                padding: '14px 16px',
              }}
            >
              <Group justify="space-between" align="flex-start">
                <Box style={{ flex: 1, marginRight: '12px' }}>
                  <Text size="xs" fw={600} style={{ color: '#E8590C' }} mb={2}>
                    PICKUP
                  </Text>
                  <Text fw={600} size="sm" style={{ color: '#1A1B1E' }} mb={4}>
                    {order.restaurantName}
                  </Text>
                  <Text size="xs" c="#5C6168" style={{ lineHeight: 1.4 }}>
                    {order.pickup.address}
                  </Text>
                </Box>
                <Button
                  size="xs"
                  variant="light"
                  style={{
                    backgroundColor: '#FFF4E6',
                    color: '#E8590C',
                    borderRadius: '8px',
                    flexShrink: 0,
                  }}
                  leftSection={<NavIcon />}
                  onClick={() => openGoogleMaps(order.pickup.lat, order.pickup.lng)}
                >
                  Navigate
                </Button>
              </Group>
            </Box>
          </Box>

          {/* Drop-off location card */}
          <Box
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              border: '1px solid #E9ECEF',
              overflow: 'hidden',
            }}
          >
            <Box
              style={{
                borderLeft: '4px solid #2F9E44',
                padding: '14px 16px',
              }}
            >
              <Group justify="space-between" align="flex-start">
                <Box style={{ flex: 1, marginRight: '12px' }}>
                  <Text size="xs" fw={600} style={{ color: '#2F9E44' }} mb={2}>
                    DROP-OFF
                  </Text>
                  <Text fw={600} size="sm" style={{ color: '#1A1B1E' }} mb={4}>
                    {order.customerName}
                  </Text>
                  <Text size="xs" c="#5C6168" style={{ lineHeight: 1.4 }}>
                    {order.dropoff.address}
                  </Text>
                </Box>
                <Button
                  size="xs"
                  variant="light"
                  style={{
                    backgroundColor: '#EBFBEE',
                    color: '#2F9E44',
                    borderRadius: '8px',
                    flexShrink: 0,
                  }}
                  leftSection={<NavIcon />}
                  onClick={() => openGoogleMaps(order.dropoff.lat, order.dropoff.lng)}
                >
                  Navigate
                </Button>
              </Group>
            </Box>
          </Box>

          {/* Items */}
          <Box
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              border: '1px solid #E9ECEF',
              padding: '14px 16px',
            }}
          >
            <Text size="xs" fw={600} c="#868E96" mb="sm">
              ORDER ITEMS
            </Text>
            <Stack gap="6px">
              {order.items.map((item) => (
                <Text key={item} size="sm" style={{ color: '#1A1B1E' }}>
                  {item}
                </Text>
              ))}
            </Stack>
          </Box>
        </Stack>
      </Box>
    </Box>
  );
}
