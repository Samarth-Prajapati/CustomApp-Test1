import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Text, UnstyledButton } from '@mantine/core';
import { useAppSelector } from '@/hooks/redux';
import type { CustomerRestaurant } from '@/features/customerRestaurants/customerRestaurantsSlice';

const BG = '#18191F';
const CARD = '#252631';
const TEXT = '#FFFFFF';
const MUTED = '#9A9BA5';
const PURPLE = '#7C5CF8';
const INPUT_BG = '#2A2B35';
const BORDER = 'rgba(255,255,255,0.08)';

const COVER_GRADIENTS = [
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

type FilterKey = 'all' | 'veg' | 'open';

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'veg', label: 'Veg only' },
  { key: 'open', label: 'Open now' },
];

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <circle cx="11" cy="11" r="7" stroke={MUTED} strokeWidth="2" />
      <path d="M16.5 16.5L21 21" stroke={MUTED} strokeWidth="2" strokeLinecap="round" />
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

function VegBadge() {
  return (
    <Box
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        backgroundColor: 'rgba(43,138,62,0.15)',
        border: '1px solid rgba(43,138,62,0.4)',
        borderRadius: '999px',
        padding: '2px 8px',
      }}
    >
      <Box
        style={{
          width: '7px',
          height: '7px',
          borderRadius: '50%',
          backgroundColor: '#2B8A3E',
          flexShrink: 0,
        }}
      />
      <Text style={{ color: '#2B8A3E', fontSize: '11px', fontWeight: 600 }}>Pure Veg</Text>
    </Box>
  );
}

function RestaurantCard({
  restaurant,
  index,
  onPress,
}: {
  restaurant: CustomerRestaurant;
  index: number;
  onPress: () => void;
}) {
  const coverBg = COVER_GRADIENTS[index % COVER_GRADIENTS.length];

  return (
    <UnstyledButton
      onClick={restaurant.isActive ? onPress : undefined}
      style={{ width: '100%', display: 'block', marginBottom: '12px' }}
    >
      <Box
        style={{
          backgroundColor: CARD,
          borderRadius: '12px',
          overflow: 'hidden',
          border: `1px solid ${BORDER}`,
          opacity: restaurant.isActive ? 1 : 0.5,
        }}
      >
        {/* Cover image area */}
        <Box
          style={{
            height: '140px',
            background: coverBg,
            position: 'relative',
            flexShrink: 0,
          }}
        >
          {restaurant.promoLabel && restaurant.isActive && (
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
              <Text style={{ color: '#FFFFFF', fontSize: '11px', fontWeight: 700 }}>
                {restaurant.promoLabel}
              </Text>
            </Box>
          )}
          {!restaurant.isActive && (
            <Box
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'rgba(0,0,0,0.45)',
              }}
            >
              <Box
                style={{
                  backgroundColor: 'rgba(0,0,0,0.7)',
                  borderRadius: '999px',
                  padding: '6px 16px',
                }}
              >
                <Text style={{ color: '#FFFFFF', fontSize: '13px', fontWeight: 700 }}>
                  Closed
                </Text>
              </Box>
            </Box>
          )}
        </Box>

        {/* Info area */}
        <Box style={{ padding: '12px 14px 14px' }}>
          <Box
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              marginBottom: '6px',
              gap: '8px',
            }}
          >
            <Text
              fw={700}
              style={{ color: TEXT, fontSize: '16px', letterSpacing: '-0.02em', flex: 1 }}
              lineClamp={1}
            >
              {restaurant.name}
            </Text>
            {restaurant.isVeg && <VegBadge />}
          </Box>

          <Text size="xs" style={{ color: MUTED, marginBottom: '10px' }}>
            {restaurant.cuisineType}
          </Text>

          {/* Stats row */}
          <Box
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              flexWrap: 'wrap',
            }}
          >
            <Box style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <StarIcon />
              <Text style={{ color: TEXT, fontSize: '12px', fontWeight: 600 }}>
                {restaurant.rating}
              </Text>
            </Box>
            <Box
              style={{
                width: '3px',
                height: '3px',
                borderRadius: '50%',
                backgroundColor: MUTED,
                flexShrink: 0,
              }}
            />
            <Text style={{ color: MUTED, fontSize: '12px' }}>{restaurant.deliveryTime}</Text>
            <Box
              style={{
                width: '3px',
                height: '3px',
                borderRadius: '50%',
                backgroundColor: MUTED,
                flexShrink: 0,
              }}
            />
            <Text style={{ color: MUTED, fontSize: '12px' }}>{restaurant.distance}</Text>
            <Box
              style={{
                width: '3px',
                height: '3px',
                borderRadius: '50%',
                backgroundColor: MUTED,
                flexShrink: 0,
              }}
            />
            <Text style={{ color: MUTED, fontSize: '12px' }}>
              Min ₹{restaurant.minOrder}
            </Text>
          </Box>
        </Box>
      </Box>
    </UnstyledButton>
  );
}

export function CustomerSearch() {
  const navigate = useNavigate();
  const restaurants = useAppSelector((s) => s.customerRestaurants.restaurants);
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return restaurants.filter((r) => {
      if (q && !r.name.toLowerCase().includes(q) && !r.cuisineType.toLowerCase().includes(q)) {
        return false;
      }
      if (activeFilter === 'veg' && !r.isVeg) return false;
      if (activeFilter === 'open' && !r.isActive) return false;
      return true;
    });
  }, [restaurants, query, activeFilter]);

  return (
    <Box style={{ backgroundColor: BG, minHeight: '100%', paddingBottom: '24px' }}>
      {/* Header */}
      <Box style={{ padding: '24px 20px 16px' }}>
        <Text fw={700} style={{ color: TEXT, fontSize: '22px', letterSpacing: '-0.4px', marginBottom: '16px' }}>
          Restaurants in Pune
        </Text>

        {/* Search bar */}
        <Box
          style={{
            backgroundColor: INPUT_BG,
            borderRadius: '12px',
            border: `1px solid ${BORDER}`,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '0 14px',
            height: '44px',
          }}
        >
          <SearchIcon />
          <Box
            component="input"
            value={query}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
            placeholder="Search restaurants or cuisines…"
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: TEXT,
              fontSize: '14px',
              fontFamily: 'inherit',
            }}
          />
          {query && (
            <UnstyledButton
              onClick={() => setQuery('')}
              style={{ color: MUTED, fontSize: '18px', lineHeight: 1 }}
            >
              ×
            </UnstyledButton>
          )}
        </Box>
      </Box>

      {/* Filter chips */}
      <Box
        style={{
          display: 'flex',
          gap: '8px',
          padding: '0 20px 20px',
          overflowX: 'auto',
          scrollbarWidth: 'none',
        }}
      >
        {FILTERS.map(({ key, label }) => (
          <UnstyledButton
            key={key}
            onClick={() => setActiveFilter(key)}
            style={{
              borderRadius: '999px',
              padding: '7px 16px',
              border: `1.5px solid ${activeFilter === key ? PURPLE : BORDER}`,
              backgroundColor: activeFilter === key ? 'rgba(124,92,248,0.15)' : INPUT_BG,
              color: activeFilter === key ? PURPLE : MUTED,
              fontSize: '13px',
              fontWeight: activeFilter === key ? 600 : 400,
              whiteSpace: 'nowrap',
              flexShrink: 0,
              transition: 'all 0.15s',
            }}
          >
            {label}
          </UnstyledButton>
        ))}
      </Box>

      {/* Results count */}
      <Box style={{ padding: '0 20px 12px' }}>
        <Text style={{ color: MUTED, fontSize: '12px' }}>
          {filtered.length} {filtered.length === 1 ? 'restaurant' : 'restaurants'} found
        </Text>
      </Box>

      {/* Restaurant list */}
      <Box style={{ padding: '0 16px' }}>
        {filtered.length === 0 ? (
          <Box style={{ textAlign: 'center', paddingTop: '48px' }}>
            <Text fw={600} style={{ color: TEXT, marginBottom: '8px' }}>
              No restaurants found
            </Text>
            <Text style={{ color: MUTED, fontSize: '14px' }}>
              Try a different search or filter
            </Text>
          </Box>
        ) : (
          filtered.map((restaurant, idx) => (
            <RestaurantCard
              key={restaurant.id}
              restaurant={restaurant}
              index={idx}
              onPress={() => navigate(`/customer/restaurant/${restaurant.id}`)}
            />
          ))
        )}
      </Box>
    </Box>
  );
}
