import { NavLink, useNavigate } from 'react-router-dom';
import { Box, Text, UnstyledButton } from '@mantine/core';
import { useAppSelector } from '@/hooks/redux';

const PURPLE = '#7C5CF8';
const PINK = '#E91E8C';
const NAV_BG = '#18191F';
const GRAY = '#9A9BA5';

function HomeIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path
        d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H5a1 1 0 01-1-1V9.5z"
        stroke={active ? PURPLE : GRAY}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={active ? 'rgba(124,92,248,0.15)' : 'none'}
      />
      <path
        d="M9 21V12h6v9"
        stroke={active ? PURPLE : GRAY}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ExploreIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <circle cx="11" cy="11" r="7" stroke={active ? PURPLE : GRAY} strokeWidth="2" />
      <path d="M16.5 16.5L21 21" stroke={active ? PURPLE : GRAY} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function OrdersIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="3" width="18" height="18" rx="3" stroke={active ? PURPLE : GRAY} strokeWidth="2" fill="none" />
      <path d="M7 8h10M7 12h10M7 16h6" stroke={active ? PURPLE : GRAY} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function ProfileIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="8" r="4" stroke={active ? PURPLE : GRAY} strokeWidth="2" fill="none" />
      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke={active ? PURPLE : GRAY} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="3" y1="6" x2="21" y2="6" stroke="white" strokeWidth="2" strokeLinecap="round" />
      <path d="M16 10a4 4 0 01-8 0" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const LEFT_ITEMS = [
  { to: '/customer/home', label: 'Home', icon: (a: boolean) => <HomeIcon active={a} /> },
  { to: '/customer/search', label: 'Explore', icon: (a: boolean) => <ExploreIcon active={a} /> },
];

const RIGHT_ITEMS = [
  { to: '/customer/orders', label: 'Orders', icon: (a: boolean) => <OrdersIcon active={a} /> },
  { to: '/customer/profile', label: 'Profile', icon: (a: boolean) => <ProfileIcon active={a} /> },
];

export function BottomNav() {
  const navigate = useNavigate();
  const cartCount = useAppSelector((s) => s.cart.items.reduce((sum, i) => sum + i.quantity, 0));

  function NavItem({
    to,
    label,
    icon,
  }: {
    to: string;
    label: string;
    icon: (active: boolean) => React.ReactNode;
  }) {
    return (
      <NavLink key={to} to={to} style={{ flex: 1, textDecoration: 'none' }}>
        {({ isActive }) => (
          <Box
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '3px',
              height: '100%',
              position: 'relative',
            }}
          >
            {isActive && (
              <Box
                style={{
                  position: 'absolute',
                  top: '8px',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(124,92,248,0.15)',
                }}
              />
            )}
            <Box style={{ position: 'relative', zIndex: 1 }}>{icon(isActive)}</Box>
            <Text
              size="xs"
              fw={isActive ? 600 : 400}
              style={{ color: isActive ? PURPLE : GRAY, lineHeight: 1.2, fontSize: '10px' }}
            >
              {label}
            </Text>
          </Box>
        )}
      </NavLink>
    );
  }

  return (
    <Box
      component="nav"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: '64px',
        backgroundColor: NAV_BG,
        borderTop: '1px solid rgba(255,255,255,0.06)',
        display: 'flex',
        alignItems: 'stretch',
        zIndex: 100,
      }}
    >
      {LEFT_ITEMS.map((item) => (
        <NavItem key={item.to} to={item.to} label={item.label} icon={item.icon} />
      ))}

      {/* Center Cart FAB */}
      <Box
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
        }}
      >
        <UnstyledButton
          onClick={() => navigate('/customer/checkout')}
          style={{
            position: 'absolute',
            top: '-20px',
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            background: `linear-gradient(135deg, ${PINK} 0%, #C2185B 100%)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: `0 4px 16px rgba(233,30,140,0.45)`,
            flexDirection: 'column',
            gap: '1px',
          }}
        >
          <CartIcon />
          {cartCount > 0 && (
            <Box
              style={{
                position: 'absolute',
                top: '-2px',
                right: '-2px',
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                backgroundColor: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontSize: '10px', fontWeight: 700, color: PINK, lineHeight: 1 }}>
                {cartCount}
              </Text>
            </Box>
          )}
        </UnstyledButton>
        <Text
          size="xs"
          style={{ color: GRAY, fontSize: '10px', marginTop: '32px', fontWeight: 400 }}
        >
          Cart
        </Text>
      </Box>

      {RIGHT_ITEMS.map((item) => (
        <NavItem key={item.to} to={item.to} label={item.label} icon={item.icon} />
      ))}
    </Box>
  );
}
