import { NavLink } from 'react-router-dom';
import { Box, UnstyledButton, Text, Stack } from '@mantine/core';

interface NavItem {
  to: string;
  label: string;
  icon: (active: boolean) => React.ReactNode;
}

function HomeIcon({ active }: { active: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path
        d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H5a1 1 0 01-1-1V9.5z"
        stroke={active ? '#E8590C' : '#868E96'}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={active ? '#FFF4E6' : 'none'}
      />
      <path
        d="M9 21V12h6v9"
        stroke={active ? '#E8590C' : '#868E96'}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SearchIcon({ active }: { active: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <circle
        cx="11"
        cy="11"
        r="7"
        stroke={active ? '#E8590C' : '#868E96'}
        strokeWidth="2"
      />
      <path
        d="M16.5 16.5L21 21"
        stroke={active ? '#E8590C' : '#868E96'}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function OrdersIcon({ active }: { active: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="3"
        stroke={active ? '#E8590C' : '#868E96'}
        strokeWidth="2"
        fill={active ? '#FFF4E6' : 'none'}
      />
      <path
        d="M7 8h10M7 12h10M7 16h6"
        stroke={active ? '#E8590C' : '#868E96'}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ProfileIcon({ active }: { active: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <circle
        cx="12"
        cy="8"
        r="4"
        stroke={active ? '#E8590C' : '#868E96'}
        strokeWidth="2"
        fill={active ? '#FFF4E6' : 'none'}
      />
      <path
        d="M4 20c0-4 3.6-7 8-7s8 3 8 7"
        stroke={active ? '#E8590C' : '#868E96'}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

const navItems: NavItem[] = [
  { to: '/customer/home', label: 'Home', icon: (a) => <HomeIcon active={a} /> },
  { to: '/customer/search', label: 'Search', icon: (a) => <SearchIcon active={a} /> },
  { to: '/customer/orders', label: 'Orders', icon: (a) => <OrdersIcon active={a} /> },
  { to: '/customer/profile', label: 'Profile', icon: (a) => <ProfileIcon active={a} /> },
];

export function BottomNav() {
  return (
    <Box
      component="nav"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: '64px',
        backgroundColor: '#FFFFFF',
        borderTop: '1px solid #E9ECEF',
        display: 'flex',
        alignItems: 'stretch',
        zIndex: 100,
        boxShadow: '0 -2px 8px rgba(26, 27, 30, 0.08)',
      }}
    >
      {navItems.map(({ to, label, icon }) => (
        <NavLink
          key={to}
          to={to}
          style={{ flex: 1, textDecoration: 'none' }}
        >
          {({ isActive }) => (
            <UnstyledButton
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '2px',
              }}
            >
              <Stack gap={2} align="center">
                {icon(isActive)}
                <Text
                  size="xs"
                  fw={isActive ? 600 : 400}
                  style={{
                    color: isActive ? '#E8590C' : '#868E96',
                    lineHeight: 1.2,
                  }}
                >
                  {label}
                </Text>
              </Stack>
            </UnstyledButton>
          )}
        </NavLink>
      ))}
    </Box>
  );
}
