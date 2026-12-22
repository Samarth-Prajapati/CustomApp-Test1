import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Text, Group, Button, UnstyledButton } from '@mantine/core';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { addItem, removeItem } from '@/features/cart/cartSlice';
import type { CustomerMenuItem } from '@/features/customerRestaurants/customerRestaurantsSlice';

const ITEM_BG_COLORS = [
  'linear-gradient(135deg, #f9e4b7, #e8a44a)',
  'linear-gradient(135deg, #fce4e4, #e87a7a)',
  'linear-gradient(135deg, #e4f9e8, #5cb96a)',
  'linear-gradient(135deg, #fff4e4, #f4c97a)',
  'linear-gradient(135deg, #e4eeff, #7a9ee8)',
  'linear-gradient(135deg, #f4e4ff, #c47ae8)',
];

const COVER_BG_COLORS = [
  'linear-gradient(135deg, #f9e4b7 0%, #f4c97a 55%, #e8a44a 100%)',
  'linear-gradient(135deg, #fce4e4 0%, #f4b8b8 55%, #e87a7a 100%)',
  'linear-gradient(135deg, #e4f9e8 0%, #a8e6b0 55%, #5cb96a 100%)',
  'linear-gradient(135deg, #e8e4ff 0%, #c4b8f4 55%, #8a7ae8 100%)',
  'linear-gradient(135deg, #fff4e4 0%, #f4c97a 55%, #e8a44a 100%)',
  'linear-gradient(135deg, #e4f0ff 0%, #b8d4f4 55%, #7aa8e8 100%)',
  'linear-gradient(135deg, #fce4f4 0%, #f4b8e0 55%, #e87ab8 100%)',
  'linear-gradient(135deg, #f4ffe4 0%, #c4f4b8 55%, #7ae87a 100%)',
  'linear-gradient(135deg, #fff4e4 0%, #e8c47a 55%, #c89a3a 100%)',
];

const MENU_TABS = ['Recommended', 'Starters', 'Main Course', 'Beverages'];

function BackArrowIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path
        d="M19 12H5M12 19l-7-7 7-7"
        stroke="#1A1B1E"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function VegDot({ isVeg }: { isVeg: boolean }) {
  return (
    <Box
      style={{
        width: '12px',
        height: '12px',
        flexShrink: 0,
        borderRadius: '2px',
        border: `1.5px solid ${isVeg ? '#2B8A3E' : '#E03131'}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: '2px',
      }}
    >
      <Box
        style={{
          width: '5px',
          height: '5px',
          borderRadius: '50%',
          backgroundColor: isVeg ? '#2B8A3E' : '#E03131',
        }}
      />
    </Box>
  );
}

export function CustomerRestaurant() {
  const { restaurantId } = useParams<{ restaurantId: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [activeTab, setActiveTab] = useState(0);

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

  const restIndex = parseInt(restaurantId?.replace(/\D/g, '') ?? '1', 10) - 1;
  const coverBg = COVER_BG_COLORS[restIndex % COVER_BG_COLORS.length];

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
      <Box style={{ flex: 1, paddingBottom: totalItems > 0 ? '80px' : '0' }}>

        {/* Cover image with overlaid back button */}
        <Box style={{ height: '170px', background: coverBg, position: 'relative', flexShrink: 0 }}>
          <UnstyledButton
            onClick={() => navigate('/customer/home')}
            style={{
              position: 'absolute',
              top: '12px',
              left: '12px',
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              backgroundColor: 'rgba(255,255,255,0.95)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 1px 4px rgba(0,0,0,0.12)',
            }}
          >
            <BackArrowIcon />
          </UnstyledButton>
        </Box>

        {/* Restaurant info */}
        <Box
          style={{
            padding: '14px 16px',
            borderBottom: '1px solid #E9ECEF',
            backgroundColor: '#FFFFFF',
          }}
        >
          <Text fw={700} style={{ fontSize: '20px', color: '#1A1B1E', letterSpacing: '-0.02em', marginBottom: '8px' }}>
            {restaurant.name}
          </Text>
          <Group gap="8px" wrap="wrap">
            <Box
              style={{
                backgroundColor: '#F8F9FA',
                border: '1px solid #E9ECEF',
                borderRadius: '999px',
                padding: '3px 10px',
              }}
            >
              <Text size="xs" c="#5C6168">★ {restaurant.rating} · {restaurant.cuisineType}</Text>
            </Box>
            <Box
              style={{
                backgroundColor: '#F8F9FA',
                border: '1px solid #E9ECEF',
                borderRadius: '999px',
                padding: '3px 10px',
              }}
            >
              <Text size="xs" c="#5C6168">🕐 {restaurant.deliveryTime}</Text>
            </Box>
            <Box
              style={{
                backgroundColor: '#F8F9FA',
                border: '1px solid #E9ECEF',
                borderRadius: '999px',
                padding: '3px 10px',
              }}
            >
              <Text size="xs" c="#5C6168">📍 {restaurant.distance}</Text>
            </Box>
          </Group>
        </Box>

        {/* Horizontal scrollable menu tabs */}
        <Box
          style={{
            display: 'flex',
            overflowX: 'auto',
            scrollbarWidth: 'none',
            borderBottom: '1px solid #E9ECEF',
            backgroundColor: '#FFFFFF',
            flexShrink: 0,
          }}
        >
          {MENU_TABS.map((tab, idx) => (
            <UnstyledButton
              key={tab}
              onClick={() => setActiveTab(idx)}
              style={{
                padding: '12px 18px',
                fontSize: '13px',
                fontWeight: activeTab === idx ? 600 : 500,
                color: activeTab === idx ? '#1A1B1E' : '#868E96',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                borderBottom: activeTab === idx ? '2px solid #1A1B1E' : '2px solid transparent',
                backgroundColor: 'transparent',
              }}
            >
              {tab}
            </UnstyledButton>
          ))}
        </Box>

        {/* Menu section header */}
        <Box style={{ padding: '16px 16px 4px', backgroundColor: '#FAFAF8' }}>
          <Text
            size="xs"
            fw={700}
            style={{
              color: '#868E96',
              textTransform: 'uppercase',
              letterSpacing: '0.07em',
              paddingBottom: '10px',
              borderBottom: '1px solid #E9ECEF',
            }}
          >
            {MENU_TABS[activeTab]}
          </Text>
        </Box>

        {/* Menu items */}
        <Box style={{ backgroundColor: '#FAFAF8' }}>
          {restaurant.menuItems.map((item, idx) => {
            const qty = getQty(item.id);
            const isLast = idx === restaurant.menuItems.length - 1;
            const itemBg = ITEM_BG_COLORS[idx % ITEM_BG_COLORS.length];

            return (
              <Box
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                  padding: '12px 16px',
                  borderBottom: isLast ? 'none' : '1px solid #E9ECEF',
                  backgroundColor: '#FFFFFF',
                  opacity: item.isAvailable ? 1 : 0.5,
                }}
              >
                {/* Veg/non-veg dot */}
                <VegDot isVeg={restaurant.isVeg || item.name.toLowerCase().includes('veg') || item.name.toLowerCase().includes('paneer') || item.name.toLowerCase().includes('dosa') || item.name.toLowerCase().includes('idli') || item.name.toLowerCase().includes('vada') || item.name.toLowerCase().includes('coffee') || item.name.toLowerCase().includes('upma') || item.name.toLowerCase().includes('pongal')} />

                {/* Item details */}
                <Box style={{ flex: 1 }}>
                  <Text fw={600} size="sm" style={{ color: '#1A1B1E', marginBottom: '3px' }}>
                    {item.name}
                  </Text>
                  <Text
                    size="xs"
                    c="#868E96"
                    style={{
                      lineHeight: 1.4,
                      marginBottom: '6px',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {item.description}
                  </Text>
                  <Text fw={700} size="sm" style={{ color: '#1A1B1E' }}>
                    ₹{item.price}
                  </Text>
                </Box>

                {/* Right: thumbnail + ADD control */}
                <Box style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                  <Box
                    style={{
                      width: '72px',
                      height: '60px',
                      borderRadius: '6px',
                      background: itemBg,
                      flexShrink: 0,
                    }}
                  />
                  {item.isAvailable && (
                    qty === 0 ? (
                      <UnstyledButton
                        onClick={() => handleAdd(item)}
                        style={{
                          border: '1.5px solid #1A1B1E',
                          backgroundColor: '#FFFFFF',
                          color: '#1A1B1E',
                          fontSize: '12px',
                          fontWeight: 700,
                          padding: '4px 16px',
                          borderRadius: '4px',
                          letterSpacing: '0.03em',
                          cursor: 'pointer',
                        }}
                      >
                        ADD
                      </UnstyledButton>
                    ) : (
                      <Box
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          border: '1.5px solid #E8590C',
                          borderRadius: '4px',
                          padding: '4px 8px',
                        }}
                      >
                        <UnstyledButton
                          onClick={() => handleRemove(item.id)}
                          style={{ fontSize: '16px', color: '#E8590C', fontWeight: 700, lineHeight: 1, padding: 0 }}
                        >
                          −
                        </UnstyledButton>
                        <Text fw={700} size="sm" style={{ color: '#E8590C', minWidth: '14px', textAlign: 'center' }}>
                          {qty}
                        </Text>
                        <UnstyledButton
                          onClick={() => handleAdd(item)}
                          style={{ fontSize: '16px', color: '#E8590C', fontWeight: 700, lineHeight: 1, padding: 0 }}
                        >
                          +
                        </UnstyledButton>
                      </Box>
                    )
                  )}
                </Box>
              </Box>
            );
          })}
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
                View cart
              </Text>
              <Text size="sm" fw={700} style={{ color: '#FFFFFF' }}>
                ₹{cartTotal.toFixed(0)}
              </Text>
            </Group>
          </Button>
        </Box>
      )}
    </Box>
  );
}
