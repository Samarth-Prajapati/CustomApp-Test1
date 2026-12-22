import { NavLink } from 'react-router-dom';
import { Box, Text, Stack } from '@mantine/core';

interface SidebarItem {
  to: string;
  label: string;
  icon: React.ReactNode;
}

function RestaurantsIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function ZonesIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
      <path d="M12 3v18M3 12h18" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function PricingIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function RefundsIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M3 10h11a4 4 0 010 8H3M3 10l4-4M3 10l4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SupportIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path
        d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ReportsIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2" />
      <path d="M8 17V13M12 17V9M16 17V11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function RidersIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="7" r="3" stroke="currentColor" strokeWidth="2" />
      <path
        d="M5 21v-2a7 7 0 0114 0v2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="19" cy="8" r="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M19 9.5v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

const items: SidebarItem[] = [
  { to: '/admin/restaurants', label: 'Restaurants', icon: <RestaurantsIcon /> },
  { to: '/admin/zones', label: 'Zones', icon: <ZonesIcon /> },
  { to: '/admin/pricing', label: 'Pricing', icon: <PricingIcon /> },
  { to: '/admin/refunds', label: 'Refunds', icon: <RefundsIcon /> },
  { to: '/admin/support', label: 'Support', icon: <SupportIcon /> },
  { to: '/admin/reports', label: 'Reports', icon: <ReportsIcon /> },
  { to: '/admin/riders', label: 'Riders', icon: <RidersIcon /> },
];

export function AdminSidebar() {
  return (
    <Box
      component="nav"
      style={{
        width: '220px',
        flexShrink: 0,
        backgroundColor: '#1A1B1E',
        borderRight: '1px solid #373A40',
        paddingTop: '8px',
        paddingBottom: '24px',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Stack gap={2} style={{ padding: '0 8px' }}>
        {items.map(({ to, label, icon }) => (
          <NavLink key={to} to={to} style={{ textDecoration: 'none' }}>
            {({ isActive }) => (
              <Box
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  color: isActive ? '#FFFFFF' : '#868E96',
                  backgroundColor: isActive ? '#E8590C' : 'transparent',
                  transition: 'background-color 0.15s, color 0.15s',
                  cursor: 'pointer',
                }}
              >
                {icon}
                <Text size="sm" fw={isActive ? 600 : 400} style={{ color: 'inherit' }}>
                  {label}
                </Text>
              </Box>
            )}
          </NavLink>
        ))}
      </Stack>
    </Box>
  );
}
