import { NavLink } from 'react-router-dom';
import { Box, UnstyledButton, Text, Stack } from '@mantine/core';
import { useAppSelector } from '@/hooks/redux';

function DeliveriesIcon({ active }: { active: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <rect
        x="1"
        y="8"
        width="18"
        height="13"
        rx="2"
        stroke={active ? '#E8590C' : '#868E96'}
        strokeWidth="2"
        fill={active ? '#FFF4E6' : 'none'}
      />
      <path
        d="M19 12h2a2 2 0 012 2v5a2 2 0 01-2 2h-2"
        stroke={active ? '#E8590C' : '#868E96'}
        strokeWidth="2"
      />
      <circle cx="6.5" cy="21" r="2" fill={active ? '#E8590C' : '#868E96'} />
      <circle cx="14.5" cy="21" r="2" fill={active ? '#E8590C' : '#868E96'} />
      <path d="M5 8V5a2 2 0 012-2h6l4 4v1" stroke={active ? '#E8590C' : '#868E96'} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

function SupportIcon({ active }: { active: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path
        d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"
        stroke={active ? '#E8590C' : '#868E96'}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={active ? '#FFF4E6' : 'none'}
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

export function RiderBottomNav() {
  const totalUnread = useAppSelector((s) =>
    s.support.conversations.reduce((sum, c) => sum + c.unreadOpsCount, 0),
  );

  const navItems = [
    { to: '/rider/deliveries', label: 'Deliveries', icon: (a: boolean) => <DeliveriesIcon active={a} /> },
    { to: '/rider/support', label: 'Support', icon: (a: boolean) => <SupportIcon active={a} />, badge: totalUnread },
    { to: '/rider/profile', label: 'Profile', icon: (a: boolean) => <ProfileIcon active={a} /> },
  ];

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
      {navItems.map(({ to, label, icon, badge }) => (
        <NavLink key={to} to={to} style={{ flex: 1, textDecoration: 'none' }}>
          {({ isActive }) => (
            <UnstyledButton
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Stack gap={2} align="center" style={{ position: 'relative' }}>
                <Box style={{ position: 'relative', display: 'inline-flex' }}>
                  {icon(isActive)}
                  {badge != null && badge > 0 && (
                    <Box
                      style={{
                        position: 'absolute',
                        top: '-4px',
                        right: '-6px',
                        backgroundColor: '#E8590C',
                        color: '#FFFFFF',
                        borderRadius: '999px',
                        fontSize: '10px',
                        fontWeight: 700,
                        minWidth: '16px',
                        height: '16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '0 4px',
                      }}
                    >
                      {badge}
                    </Box>
                  )}
                </Box>
                <Text
                  size="xs"
                  fw={isActive ? 600 : 400}
                  style={{ color: isActive ? '#E8590C' : '#868E96', lineHeight: 1.2 }}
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
