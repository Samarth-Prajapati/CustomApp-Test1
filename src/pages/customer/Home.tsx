import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Text, UnstyledButton, Group, Menu } from '@mantine/core';
import { useAppSelector, useAppDispatch } from '@/hooks/redux';
import { addItem, removeItem } from '@/features/cart/cartSlice';
import { setAppMode } from '@/features/appMode/appModeSlice';
import type { CustomerRestaurant } from '@/features/customerRestaurants/customerRestaurantsSlice';

/* ── design tokens for dark theme ── */
const BG = '#18191F';
const CARD = '#252631';
const PURPLE = '#7C5CF8';
const PINK = '#E91E8C';
const TEXT = '#FFFFFF';
const MUTED = '#9A9BA5';

/* ── category config ── */
const CATEGORIES = [
  { label: 'Pizza',   letter: 'P', bg: '#E8872A' },
  { label: 'Burger',  letter: 'B', bg: '#C07840' },
  { label: 'Rolls',   letter: 'R', bg: '#C89030' },
  { label: 'Sweets',  letter: 'S', bg: '#E04870' },
  { label: 'Healthy', letter: 'H', bg: '#48A060' },
];

/* ── dish image gradients ── */
const DISH_GRADIENTS = [
  'linear-gradient(135deg,#E8872A,#C05A10)',
  'linear-gradient(135deg,#C07840,#8C4C18)',
  'linear-gradient(135deg,#48A060,#2A6A3A)',
  'linear-gradient(135deg,#C89030,#8C6010)',
  'linear-gradient(135deg,#E04870,#A02040)',
  'linear-gradient(135deg,#7C5CF8,#4A30C0)',
  'linear-gradient(135deg,#E8A030,#C06010)',
  'linear-gradient(135deg,#60B8A0,#307860)',
];

/* ── helpers ── */
interface TrendingDish {
  id: string;
  name: string;
  restaurantName: string;
  restaurantId: string;
  price: number;
  isVeg: boolean;
  gradientIdx: number;
}

function buildTrendingDishes(restaurants: CustomerRestaurant[]): TrendingDish[] {
  const dishes: TrendingDish[] = [];
  let gIdx = 0;
  for (const r of restaurants) {
    for (const item of r.menuItems.slice(0, 3)) {
      if (!item.isAvailable) continue;
      const nonVegKw = ['chicken','mutton','lamb','fish','prawn','egg','beef','pork'];
      const isVeg = r.isVeg || !nonVegKw.some((kw) => item.name.toLowerCase().includes(kw));
      dishes.push({
        id: item.id,
        name: item.name,
        restaurantName: r.name,
        restaurantId: r.id,
        price: item.price,
        isVeg,
        gradientIdx: gIdx % DISH_GRADIENTS.length,
      });
      gIdx++;
    }
  }
  return dishes;
}

/* ── sub-components ── */
function VegBadge({ isVeg }: { isVeg: boolean }) {
  const color = isVeg ? '#2F9E44' : '#E03131';
  return (
    <Box
      style={{
        width: '14px',
        height: '14px',
        border: `1.5px solid ${color}`,
        borderRadius: '2px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <Box style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: color }} />
    </Box>
  );
}

function BookmarkCircle() {
  return (
    <Box
      style={{
        position: 'absolute',
        top: '8px',
        right: '8px',
        width: '28px',
        height: '28px',
        borderRadius: '50%',
        backgroundColor: 'rgba(0,0,0,0.55)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Box
        style={{
          width: '14px',
          height: '14px',
          borderRadius: '50%',
          border: '2px solid rgba(255,255,255,0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Box style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.7)' }} />
      </Box>
    </Box>
  );
}

function PlusCircle() {
  return (
    <Box
      style={{
        width: '32px',
        height: '32px',
        borderRadius: '50%',
        backgroundColor: PURPLE,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path d="M12 5v14M5 12h14" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </Box>
  );
}

function DishCard({
  dish,
  qty,
  onAdd,
  onRemove,
}: {
  dish: TrendingDish;
  qty: number;
  onAdd: () => void;
  onRemove: () => void;
}) {
  return (
    <Box
      style={{
        backgroundColor: CARD,
        borderRadius: '16px',
        overflow: 'hidden',
        flex: 1,
      }}
    >
      {/* Image */}
      <Box
        style={{
          height: '110px',
          background: DISH_GRADIENTS[dish.gradientIdx],
          position: 'relative',
        }}
      >
        <BookmarkCircle />
      </Box>

      {/* Info */}
      <Box style={{ padding: '10px 10px 12px' }}>
        <Group gap="6px" align="center" mb="3px">
          <VegBadge isVeg={dish.isVeg} />
          <Text fw={700} size="sm" style={{ color: TEXT, lineHeight: 1.3, flex: 1 }} lineClamp={1}>
            {dish.name}
          </Text>
        </Group>
        <Text size="xs" style={{ color: MUTED, marginBottom: '10px' }} lineClamp={1}>
          {dish.restaurantName}
        </Text>
        <Group justify="space-between" align="center">
          <Text fw={700} style={{ color: TEXT, fontSize: '15px' }}>
            Rs {dish.price}
          </Text>
          {qty === 0 ? (
            <UnstyledButton onClick={onAdd}>
              <PlusCircle />
            </UnstyledButton>
          ) : (
            <Group gap="8px" align="center">
              <UnstyledButton
                onClick={onRemove}
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(124,92,248,0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: PURPLE,
                  fontWeight: 700,
                  fontSize: '18px',
                  lineHeight: 1,
                }}
              >
                −
              </UnstyledButton>
              <Text fw={700} style={{ color: PURPLE, minWidth: '14px', textAlign: 'center' }}>
                {qty}
              </Text>
              <UnstyledButton onClick={onAdd}>
                <PlusCircle />
              </UnstyledButton>
            </Group>
          )}
        </Group>
      </Box>
    </Box>
  );
}

/* ── main page ── */
export function CustomerHome() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [orderMode, setOrderMode] = useState<'delivery' | 'pickup' | 'dine-in'>('delivery');

  const restaurants = useAppSelector((s) => s.customerRestaurants.restaurants);
  const cartItems = useAppSelector((s) => s.cart.items);
  const cartRestaurants = useAppSelector((s) => s.customerRestaurants.restaurants);

  const totalItems = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const dishes = buildTrendingDishes(restaurants);

  function getQty(itemId: string) {
    return cartItems.find((c) => c.id === itemId)?.quantity ?? 0;
  }

  function handleAdd(dish: TrendingDish) {
    const restaurant = cartRestaurants.find((r) => r.id === dish.restaurantId);
    if (!restaurant) return;
    dispatch(addItem({ restaurantId: dish.restaurantId, restaurantName: dish.restaurantName, item: { id: dish.id, name: dish.name, price: dish.price } }));
  }

  function handleRemove(itemId: string) {
    dispatch(removeItem(itemId));
  }

  return (
    <Box style={{ backgroundColor: BG, minHeight: '100%', paddingBottom: totalItems > 0 ? '80px' : '24px' }}>

      {/* ── Header ── */}
      <Box style={{ padding: '24px 20px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Text style={{ color: MUTED, fontSize: '14px', marginBottom: '4px' }}>Hey Samarth</Text>
          <Text fw={700} style={{ color: TEXT, fontSize: '26px', lineHeight: 1.25, letterSpacing: '-0.5px' }}>
            What are you craving?
          </Text>
        </Box>
        <Menu shadow="lg" width={180} position="bottom-end">
          <Menu.Target>
            <UnstyledButton
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                backgroundColor: '#2A2B35',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                marginTop: '4px',
                flexShrink: 0,
              }}
            >
              <Box style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: '#3A3B45', border: '1px solid rgba(255,255,255,0.1)' }} />
              <Box
                style={{
                  position: 'absolute',
                  top: '4px',
                  right: '4px',
                  width: '10px',
                  height: '10px',
                  borderRadius: '50%',
                  backgroundColor: PINK,
                  border: '2px solid #18191F',
                }}
              />
            </UnstyledButton>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Label>Dev — switch view</Menu.Label>
            <Menu.Item onClick={() => { dispatch(setAppMode('restaurant')); navigate('/restaurant/orders'); }}>
              Restaurant view
            </Menu.Item>
            <Menu.Item onClick={() => { dispatch(setAppMode('admin')); navigate('/admin/restaurants'); }}>
              Admin console
            </Menu.Item>
            <Menu.Item onClick={() => { dispatch(setAppMode('rider')); navigate('/rider/deliveries'); }}>
              Rider view
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </Box>

      {/* ── Order mode tabs ── */}
      <Box style={{ padding: '0 20px 20px' }}>
        <Box
          style={{
            backgroundColor: '#2A2B35',
            borderRadius: '999px',
            padding: '4px',
            display: 'flex',
            gap: '2px',
          }}
        >
          {(['delivery', 'pickup', 'dine-in'] as const).map((mode) => (
            <UnstyledButton
              key={mode}
              onClick={() => setOrderMode(mode)}
              style={{
                flex: 1,
                padding: '10px 0',
                borderRadius: '999px',
                backgroundColor: orderMode === mode ? PURPLE : 'transparent',
                color: orderMode === mode ? TEXT : MUTED,
                fontWeight: orderMode === mode ? 700 : 500,
                fontSize: '14px',
                textAlign: 'center',
                transition: 'background-color 0.2s',
                textTransform: 'capitalize',
              }}
            >
              {mode.replace('-', '‑')}
            </UnstyledButton>
          ))}
        </Box>
      </Box>

      {/* ── Promo banner ── */}
      <Box style={{ padding: '0 20px 24px' }}>
        <Box
          style={{
            background: 'linear-gradient(135deg, #7C5CF8 0%, #C2185B 60%, #E91E8C 100%)',
            borderRadius: '20px',
            padding: '20px 24px',
            position: 'relative',
            overflow: 'hidden',
            minHeight: '120px',
          }}
        >
          {/* decorative circles */}
          <Box style={{ position: 'absolute', right: '-20px', top: '-30px', width: '130px', height: '130px', borderRadius: '50%', border: '2px solid rgba(255,255,255,0.25)', pointerEvents: 'none' }} />
          <Box style={{ position: 'absolute', right: '20px', bottom: '-40px', width: '100px', height: '100px', borderRadius: '50%', border: '2px solid rgba(255,255,255,0.18)', pointerEvents: 'none' }} />

          <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '6px' }}>
            Weekend Feast
          </Text>
          <Text fw={700} style={{ color: TEXT, fontSize: '24px', letterSpacing: '-0.5px', lineHeight: 1.2, marginBottom: '4px' }}>
            Flat Rs 150 off
          </Text>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: '13px', marginBottom: '16px' }}>
            on orders above Rs 499
          </Text>
          <UnstyledButton
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '999px',
              padding: '8px 20px',
              display: 'inline-flex',
              alignItems: 'center',
            }}
          >
            <Text fw={700} style={{ color: PURPLE, fontSize: '13px' }}>Order now</Text>
          </UnstyledButton>
        </Box>
      </Box>

      {/* ── Category circles ── */}
      <Box
        style={{
          overflowX: 'auto',
          scrollbarWidth: 'none',
          paddingLeft: '20px',
          paddingRight: '20px',
          marginBottom: '28px',
        }}
      >
        <Box style={{ display: 'flex', gap: '20px', width: 'max-content' }}>
          {CATEGORIES.map(({ label, letter, bg }) => (
            <UnstyledButton
              key={label}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', flexShrink: 0 }}
            >
              <Box
                style={{
                  width: '62px',
                  height: '62px',
                  borderRadius: '50%',
                  backgroundColor: bg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text fw={700} style={{ color: '#FFFFFF', fontSize: '22px', letterSpacing: '-0.5px' }}>
                  {letter}
                </Text>
              </Box>
              <Text style={{ color: MUTED, fontSize: '12px', fontWeight: 500 }}>{label}</Text>
            </UnstyledButton>
          ))}
        </Box>
      </Box>

      {/* ── Trending dishes header ── */}
      <Box style={{ padding: '0 20px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text fw={700} style={{ color: TEXT, fontSize: '20px', letterSpacing: '-0.3px' }}>
          Trending dishes
        </Text>
        <UnstyledButton onClick={() => navigate('/customer/search')}>
          <Text fw={600} style={{ color: PURPLE, fontSize: '14px' }}>See all</Text>
        </UnstyledButton>
      </Box>

      {/* ── 2-column dish grid ── */}
      <Box style={{ padding: '0 16px' }}>
        <Box
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '12px',
          }}
        >
          {dishes.map((dish) => {
            const qty = getQty(dish.id);
            return (
              <DishCard
                key={dish.id}
                dish={dish}
                qty={qty}
                onAdd={() => handleAdd(dish)}
                onRemove={() => handleRemove(dish.id)}
              />
            );
          })}
        </Box>
      </Box>

      {/* ── Floating cart bar ── */}
      {totalItems > 0 && (
        <Box
          style={{
            position: 'fixed',
            bottom: '64px',
            left: 0,
            right: 0,
            padding: '10px 16px',
            zIndex: 50,
          }}
        >
          <UnstyledButton
            onClick={() => navigate('/customer/checkout')}
            style={{ width: '100%' }}
          >
            <Box
              style={{
                backgroundColor: PURPLE,
                borderRadius: '16px',
                padding: '14px 20px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                boxShadow: '0 8px 24px rgba(124,92,248,0.45)',
              }}
            >
              <Box
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Text fw={700} style={{ color: PURPLE, fontSize: '14px', lineHeight: 1 }}>
                  {totalItems}
                </Text>
              </Box>
              <Text fw={700} style={{ color: TEXT, fontSize: '16px', flex: 1 }}>
                Rs {subtotal}
              </Text>
              <Text fw={700} style={{ color: TEXT, fontSize: '15px' }}>
                View cart &gt;
              </Text>
            </Box>
          </UnstyledButton>
        </Box>
      )}
    </Box>
  );
}
