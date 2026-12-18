import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Text, Group, Stack, UnstyledButton, Button } from '@mantine/core';
import { useAppSelector } from '@/hooks/redux';

const CUISINES = ['All', 'North Indian', 'South Indian', 'Fast Food', 'Chinese'];

function PinIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="#E8590C" />
      <circle cx="12" cy="9" r="2.5" fill="white" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
      <path d="M6 9l6 6 6-6" stroke="#5C6168" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" stroke="#1A1B1E" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <circle cx="11" cy="11" r="8" stroke="#868E96" strokeWidth="2" />
      <path d="M21 21l-4.35-4.35" stroke="#868E96" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="#F59F00">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="#5C6168" strokeWidth="1.8" />
      <path d="M12 6v6l4 2" stroke="#5C6168" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function CustomerHome() {
  const navigate = useNavigate();
  const [selectedCuisine, setSelectedCuisine] = useState('All');

  const restaurants = useAppSelector((s) => s.customerRestaurants.restaurants);
  const cartItems = useAppSelector((s) => s.cart.items);
  const deliveryFee = useAppSelector((s) => s.cart.deliveryFee);

  const filtered =
    selectedCuisine === 'All'
      ? restaurants
      : restaurants.filter((r) => r.cuisineType === selectedCuisine);

  const openCount = filtered.filter((r) => r.isActive).length;

  const totalItems = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const cartTotal = subtotal + (totalItems > 0 ? deliveryFee : 0);

  return (
    <Box style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      <Box style={{ flex: 1, paddingBottom: totalItems > 0 ? '80px' : '24px' }}>

        {/* Location header */}
        <Box
          style={{
            padding: '16px 16px 0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <UnstyledButton style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <PinIcon />
            <Text fw={600} size="sm" style={{ color: '#1A1B1E' }}>
              Pune, Maharashtra
            </Text>
            <ChevronDownIcon />
          </UnstyledButton>
          <UnstyledButton
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              backgroundColor: '#F1F3F5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <BellIcon />
          </UnstyledButton>
        </Box>

        {/* Search bar */}
        <UnstyledButton
          onClick={() => navigate('/customer/search')}
          style={{ display: 'block', margin: '14px 16px 0', width: 'calc(100% - 32px)' }}
        >
          <Box
            style={{
              backgroundColor: '#F1F3F5',
              borderRadius: '12px',
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <SearchIcon />
            <Text size="sm" c="#868E96">
              Search for restaurants or dishes...
            </Text>
          </Box>
        </UnstyledButton>

        {/* Cuisine filter chips */}
        <Box
          style={{
            overflowX: 'auto',
            scrollbarWidth: 'none',
            marginTop: '16px',
            paddingLeft: '16px',
            paddingRight: '16px',
          }}
        >
          <Box style={{ display: 'flex', gap: '8px', paddingBottom: '4px', width: 'max-content' }}>
            {CUISINES.map((cuisine) => {
              const active = selectedCuisine === cuisine;
              return (
                <UnstyledButton
                  key={cuisine}
                  onClick={() => setSelectedCuisine(cuisine)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '999px',
                    backgroundColor: active ? '#E8590C' : '#F1F3F5',
                    color: active ? '#FFFFFF' : '#5C6168',
                    fontWeight: 600,
                    fontSize: '13px',
                    whiteSpace: 'nowrap',
                    transition: 'background-color 0.15s',
                  }}
                >
                  {cuisine}
                </UnstyledButton>
              );
            })}
          </Box>
        </Box>

        {/* Section header */}
        <Box style={{ padding: '20px 16px 12px' }}>
          <Text fw={700} style={{ fontSize: '18px', color: '#1A1B1E' }}>
            Restaurants near you
          </Text>
          <Text size="sm" c="#5C6168" mt="2px">
            {openCount} open
          </Text>
        </Box>

        {/* Restaurant list */}
        {filtered.length === 0 ? (
          <Box style={{ padding: '32px 16px', textAlign: 'center' }}>
            <Text fw={600} c="#1A1B1E" mb="4px">No restaurants found</Text>
            <Text size="sm" c="#868E96">Try a different cuisine filter.</Text>
          </Box>
        ) : (
          <Stack gap="12px" style={{ padding: '0 16px' }}>
            {filtered.map((restaurant) => (
              <UnstyledButton
                key={restaurant.id}
                onClick={() => navigate(`/customer/restaurant/${restaurant.id}`)}
                style={{ width: '100%', textAlign: 'left' }}
              >
                <Box
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '12px',
                    border: '1px solid #E9ECEF',
                    boxShadow: '0 2px 8px rgba(26,27,30,0.08)',
                    overflow: 'hidden',
                    opacity: restaurant.isActive ? 1 : 0.6,
                  }}
                >
                  {/* Image placeholder */}
                  <Box
                    style={{
                      height: '140px',
                      backgroundColor: '#FFF4E6',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative',
                    }}
                  >
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" opacity={0.4}>
                      <path d="M3 2h18v20H3zM9 2v20M15 2v20M3 8h18M3 14h18" stroke="#E8590C" strokeWidth="1.5" />
                    </svg>

                    {restaurant.isPromoted && (
                      <Box
                        style={{
                          position: 'absolute',
                          top: '10px',
                          left: '10px',
                          backgroundColor: '#E8590C',
                          borderRadius: '999px',
                          padding: '3px 10px',
                        }}
                      >
                        <Text size="xs" fw={700} style={{ color: '#FFFFFF' }}>
                          Promoted
                        </Text>
                      </Box>
                    )}

                    <Box
                      style={{
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        backgroundColor: '#FFFFFF',
                        borderRadius: '999px',
                        padding: '4px 10px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.12)',
                      }}
                    >
                      <StarIcon />
                      <Text size="xs" fw={700} style={{ color: '#1A1B1E' }}>
                        {restaurant.rating}
                      </Text>
                    </Box>

                    {!restaurant.isActive && (
                      <Box
                        style={{
                          position: 'absolute',
                          inset: 0,
                          backgroundColor: 'rgba(255,255,255,0.45)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Box
                          style={{
                            backgroundColor: '#1A1B1E',
                            borderRadius: '999px',
                            padding: '6px 18px',
                          }}
                        >
                          <Text size="sm" fw={700} style={{ color: '#FFFFFF' }}>
                            Closed
                          </Text>
                        </Box>
                      </Box>
                    )}
                  </Box>

                  {/* Restaurant info */}
                  <Box style={{ padding: '14px 16px' }}>
                    <Text fw={700} size="md" style={{ color: '#1A1B1E' }}>
                      {restaurant.name}
                    </Text>
                    <Text size="xs" c="#868E96" mt="2px">
                      {restaurant.cuisineType}
                    </Text>
                    <Group gap="6px" align="center" mt="8px">
                      <Group gap="4px" align="center">
                        <ClockIcon />
                        <Text size="xs" c="#5C6168">
                          {restaurant.deliveryTime}
                        </Text>
                      </Group>
                      <Box
                        style={{
                          width: '3px',
                          height: '3px',
                          borderRadius: '50%',
                          backgroundColor: '#DEE2E6',
                        }}
                      />
                      <Text size="xs" c="#5C6168">
                        Min ₹{restaurant.minOrder}
                      </Text>
                    </Group>
                  </Box>
                </Box>
              </UnstyledButton>
            ))}
          </Stack>
        )}
      </Box>

      {/* Sticky cart bar */}
      {totalItems > 0 && (
        <Box
          style={{
            position: 'fixed',
            bottom: '64px',
            left: 0,
            right: 0,
            padding: '12px 16px',
            zIndex: 50,
          }}
        >
          <Button
            style={{
              width: '100%',
              height: '52px',
              borderRadius: '12px',
              backgroundColor: '#E8590C',
              boxShadow: '0 8px 24px rgba(232,89,12,0.35)',
              fontSize: '15px',
              fontWeight: 600,
            }}
            onClick={() => navigate('/customer/checkout')}
          >
            <Group justify="space-between" style={{ width: '100%' }} align="center">
              <Box
                style={{
                  backgroundColor: '#D9480F',
                  borderRadius: '6px',
                  padding: '2px 8px',
                  minWidth: '24px',
                }}
              >
                <Text size="sm" fw={700} style={{ color: '#FFFFFF' }}>
                  {totalItems}
                </Text>
              </Box>
              <Text size="sm" fw={700} style={{ color: '#FFFFFF' }}>
                View Cart · ₹{cartTotal.toFixed(0)}
              </Text>
              <Text size="sm" style={{ color: 'rgba(255,255,255,0.7)' }}>›</Text>
            </Group>
          </Button>
        </Box>
      )}
    </Box>
  );
}
