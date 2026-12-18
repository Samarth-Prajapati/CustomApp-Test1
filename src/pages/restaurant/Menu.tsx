import { Box, Text, Group, Stack, Button, UnstyledButton } from '@mantine/core';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { toggleMenuItemAvailability } from '@/features/customerRestaurants/customerRestaurantsSlice';
import type { CustomerMenuItem } from '@/features/customerRestaurants/customerRestaurantsSlice';
import { patchMenuItemAvailability } from '@/services/restaurantMenuApi';

// Hardcoded for the prototype — in production this comes from auth context
const RESTAURANT_ID = 'rest-001';

export function RestaurantMenu() {
  const dispatch = useAppDispatch();
  const restaurant = useAppSelector((s) =>
    s.customerRestaurants.restaurants.find((r) => r.id === RESTAURANT_ID),
  );

  function handleToggle(item: CustomerMenuItem) {
    const next = !item.isAvailable;
    dispatch(toggleMenuItemAvailability({ restaurantId: RESTAURANT_ID, itemId: item.id, isAvailable: next }));
    patchMenuItemAvailability(RESTAURANT_ID, item.id, next).catch(() => {});
  }

  if (!restaurant) {
    return (
      <Box style={{ padding: '48px 24px', textAlign: 'center' }}>
        <Text fw={600} c="#1A1B1E" mb="4px">No menu items</Text>
        <Text size="sm" c="#868E96">Check back after the menu is configured.</Text>
      </Box>
    );
  }

  const availableCount = restaurant.menuItems.filter((m) => m.isAvailable).length;
  const totalCount = restaurant.menuItems.length;

  return (
    <Box>
      <Box mb="24px">
        <Text fw={700} style={{ fontSize: '22px', color: '#1A1B1E' }}>
          Menu Management
        </Text>
        <Text size="sm" c="#5C6168" mt="2px">
          {restaurant.name} · {availableCount} of {totalCount} items available
        </Text>
        <Text size="sm" c="#868E96" mt="6px">
          Toggle items to control what customers can order right now.
        </Text>
      </Box>

      {restaurant.menuItems.length === 0 ? (
        <Box
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '12px',
            border: '1px solid #E9ECEF',
            padding: '48px 24px',
            textAlign: 'center',
          }}
        >
          <Text fw={600} c="#1A1B1E" mb="4px">No menu items</Text>
          <Text size="sm" c="#868E96">Check back after the menu is configured.</Text>
        </Box>
      ) : (
        <Stack gap="12px">
          {restaurant.menuItems.map((item) => (
            <Box
              key={item.id}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '12px',
                border: '1px solid #E9ECEF',
                boxShadow: '0 2px 8px rgba(26,27,30,0.08)',
                padding: '16px 20px',
              }}
            >
              <Group justify="space-between" align="flex-start" gap="16px">
                {/* Left: item details */}
                <Box style={{ flex: 1, opacity: item.isAvailable ? 1 : 0.5 }}>
                  <Text fw={600} size="sm" style={{ color: '#1A1B1E', fontSize: '15px' }}>
                    {item.name}
                  </Text>
                  <Text
                    size="xs"
                    c="#868E96"
                    mt="2px"
                    style={{
                      lineHeight: 1.4,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {item.description}
                  </Text>
                  <Text fw={700} size="sm" style={{ color: '#E8590C', marginTop: '8px' }}>
                    ₹{item.price}
                  </Text>
                </Box>

                {/* Right: availability control */}
                <Box
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-end',
                    gap: '8px',
                    flexShrink: 0,
                  }}
                >
                  {/* Status pill */}
                  <Box
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      backgroundColor: item.isAvailable ? '#EBFBEE' : '#F1F3F5',
                      borderRadius: '999px',
                      padding: '4px 12px',
                    }}
                  >
                    <Box
                      style={{
                        width: '6px',
                        height: '6px',
                        borderRadius: '50%',
                        backgroundColor: item.isAvailable ? '#2F9E44' : '#868E96',
                        flexShrink: 0,
                      }}
                    />
                    <Text
                      size="xs"
                      fw={600}
                      style={{ color: item.isAvailable ? '#2F9E44' : '#868E96' }}
                    >
                      {item.isAvailable ? 'Available' : 'Unavailable'}
                    </Text>
                  </Box>

                  {/* Toggle action */}
                  {item.isAvailable ? (
                    <UnstyledButton onClick={() => handleToggle(item)}>
                      <Text
                        size="xs"
                        style={{
                          color: '#868E96',
                          textDecoration: 'underline',
                          textUnderlineOffset: '2px',
                        }}
                      >
                        Mark unavailable
                      </Text>
                    </UnstyledButton>
                  ) : (
                    <Button
                      size="xs"
                      style={{
                        height: '36px',
                        borderRadius: '8px',
                        backgroundColor: '#E8590C',
                        fontSize: '12px',
                        fontWeight: 600,
                        paddingLeft: '14px',
                        paddingRight: '14px',
                      }}
                      onClick={() => handleToggle(item)}
                    >
                      Mark available
                    </Button>
                  )}
                </Box>
              </Group>
            </Box>
          ))}
        </Stack>
      )}
    </Box>
  );
}
