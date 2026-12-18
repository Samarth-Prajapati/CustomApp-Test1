import { useParams, useNavigate } from 'react-router-dom';
import { Box, Text, Group, Stack, Button, UnstyledButton } from '@mantine/core';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { addItem, removeItem } from '@/features/cart/cartSlice';
import type { CustomerMenuItem } from '@/features/customerRestaurants/customerRestaurantsSlice';

function BackArrowIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path
        d="M19 12H5M12 19l-7-7 7-7"
        stroke="#1A1B1E"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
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

function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M12 5v14M5 12h14" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

function MinusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M5 12h14" stroke="#E8590C" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function CustomerRestaurant() {
  const { restaurantId } = useParams<{ restaurantId: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const restaurant = useAppSelector((s) =>
    s.customerRestaurants.restaurants.find((r) => r.id === restaurantId),
  );
  const cartItems = useAppSelector((s) => s.cart.items);
  const deliveryFee = useAppSelector((s) => s.cart.deliveryFee);

  const totalItems = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const cartTotal = subtotal + (totalItems > 0 ? deliveryFee : 0);

  if (!restaurant) {
    return (
      <Box style={{ padding: '64px 16px 16px', textAlign: 'center' }}>
        <Text fw={600} c="#1A1B1E" mb="16px">
          Restaurant not found
        </Text>
        <Button
          style={{ backgroundColor: '#E8590C', borderRadius: '12px' }}
          onClick={() => navigate('/customer/home')}
        >
          Back to Home
        </Button>
      </Box>
    );
  }

  function getQty(itemId: string) {
    return cartItems.find((i) => i.id === itemId)?.quantity ?? 0;
  }

  function handleAdd(item: CustomerMenuItem) {
    dispatch(
      addItem({
        restaurantId: restaurant!.id,
        restaurantName: restaurant!.name,
        item: { id: item.id, name: item.name, price: item.price },
      }),
    );
  }

  function handleRemove(itemId: string) {
    dispatch(removeItem(itemId));
  }

  return (
    <Box style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      <Box style={{ flex: 1, paddingBottom: totalItems > 0 ? '80px' : '24px' }}>

        {/* Header */}
        <Box
          style={{
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <UnstyledButton
            onClick={() => navigate('/customer/home')}
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              backgroundColor: '#F1F3F5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <BackArrowIcon />
          </UnstyledButton>
          <Text fw={700} style={{ fontSize: '18px', color: '#1A1B1E', flex: 1 }}>
            {restaurant.name}
          </Text>
          <Box
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '999px',
              padding: '4px 10px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              border: '1px solid #E9ECEF',
              flexShrink: 0,
            }}
          >
            <StarIcon />
            <Text size="xs" fw={700} style={{ color: '#1A1B1E' }}>
              {restaurant.rating}
            </Text>
          </Box>
        </Box>

        {/* Hero image */}
        <Box
          style={{
            height: '140px',
            backgroundColor: '#FFF4E6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" opacity={0.4}>
            <path d="M3 2h18v20H3zM9 2v20M15 2v20M3 8h18M3 14h18" stroke="#E8590C" strokeWidth="1.5" />
          </svg>
        </Box>

        {/* Info row */}
        <Box
          style={{
            padding: '14px 16px',
            borderBottom: '1px solid #F1F3F5',
          }}
        >
          <Group gap="8px" align="center">
            <Text size="sm" c="#5C6168">
              {restaurant.cuisineType}
            </Text>
            <Box
              style={{ width: '3px', height: '3px', borderRadius: '50%', backgroundColor: '#DEE2E6' }}
            />
            <Text size="sm" c="#5C6168">
              {restaurant.deliveryTime}
            </Text>
            <Box
              style={{ width: '3px', height: '3px', borderRadius: '50%', backgroundColor: '#DEE2E6' }}
            />
            <Text size="sm" c="#5C6168">
              Min ₹{restaurant.minOrder}
            </Text>
          </Group>
        </Box>

        {/* Menu */}
        <Box style={{ padding: '20px 16px 0' }}>
          <Text
            fw={700}
            size="sm"
            c="#868E96"
            mb="12px"
            style={{ letterSpacing: '0.5px' }}
          >
            MENU
          </Text>
          <Stack gap="1px">
            {restaurant.menuItems.map((item, idx) => {
              const qty = getQty(item.id);
              const isFirst = idx === 0;
              const isLast = idx === restaurant.menuItems.length - 1;
              return (
                <Box
                  key={item.id}
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: isFirst
                      ? '12px 12px 0 0'
                      : isLast
                        ? '0 0 12px 12px'
                        : '0',
                    padding: '14px 16px',
                    border: '1px solid #E9ECEF',
                    borderBottom: isLast ? '1px solid #E9ECEF' : 'none',
                  }}
                >
                  <Group justify="space-between" align="flex-start">
                    <Box
                      style={{
                        flex: 1,
                        marginRight: '12px',
                        opacity: item.isAvailable ? 1 : 0.5,
                      }}
                    >
                      <Text fw={600} size="sm" style={{ color: '#1A1B1E' }}>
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
                      <Text fw={700} size="sm" style={{ color: '#1A1B1E', marginTop: '8px' }}>
                        ₹{item.price}
                      </Text>
                    </Box>

                    {item.isAvailable ? (
                      qty === 0 ? (
                        <UnstyledButton
                          onClick={() => handleAdd(item)}
                          style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '8px',
                            backgroundColor: '#E8590C',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                            marginTop: '4px',
                          }}
                        >
                          <PlusIcon />
                        </UnstyledButton>
                      ) : (
                        <Box
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            marginTop: '4px',
                            backgroundColor: '#FFF4E6',
                            borderRadius: '8px',
                            padding: '4px 8px',
                            flexShrink: 0,
                          }}
                        >
                          <UnstyledButton
                            onClick={() => handleRemove(item.id)}
                            style={{
                              width: '24px',
                              height: '24px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <MinusIcon />
                          </UnstyledButton>
                          <Text
                            fw={700}
                            size="sm"
                            style={{
                              color: '#E8590C',
                              minWidth: '16px',
                              textAlign: 'center',
                            }}
                          >
                            {qty}
                          </Text>
                          <UnstyledButton
                            onClick={() => handleAdd(item)}
                            style={{
                              width: '24px',
                              height: '24px',
                              borderRadius: '6px',
                              backgroundColor: '#E8590C',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <PlusIcon />
                          </UnstyledButton>
                        </Box>
                      )
                    ) : (
                      <Box
                        style={{
                          backgroundColor: '#F1F3F5',
                          borderRadius: '8px',
                          padding: '8px 12px',
                          marginTop: '4px',
                          flexShrink: 0,
                        }}
                      >
                        <Text size="xs" fw={600} c="#868E96">
                          Unavailable
                        </Text>
                      </Box>
                    )}
                  </Group>
                </Box>
              );
            })}
          </Stack>
        </Box>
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
