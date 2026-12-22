import { useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Box, Group, Text, Badge, ActionIcon, Menu, UnstyledButton } from '@mantine/core';
import { useAppDispatch } from '@/hooks/redux';
import { setAppMode } from '@/features/appMode/appModeSlice';
import { useNotifications } from '@/hooks/useNotifications';

const NAV_TABS = [
  { label: 'Orders', path: '/restaurant/orders' },
  { label: 'Menu', path: '/restaurant/menu' },
];

export function RestaurantLayout() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { requestPermission } = useNotifications();

  useEffect(() => {
    requestPermission();
  }, [requestPermission]);

  function switchTo(mode: 'customer' | 'admin' | 'rider') {
    dispatch(setAppMode(mode));
    if (mode === 'customer') navigate('/customer/home');
    else if (mode === 'admin') navigate('/admin/restaurants');
    else navigate('/rider/deliveries');
  }

  return (
    <Box
      style={{
        minHeight: '100dvh',
        backgroundColor: '#FAFAF8',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Top bar */}
      <Box
        component="header"
        style={{
          backgroundColor: '#1A1B1E',
          padding: '0 24px',
          height: '64px',
          display: 'flex',
          alignItems: 'center',
          flexShrink: 0,
        }}
      >
        <Group justify="space-between" align="center" style={{ width: '100%' }}>
          <Group gap="md" align="center">
            <Text fw={700} size="xl" style={{ color: '#FFFFFF', letterSpacing: '-0.5px' }}>
              QuickPlate
            </Text>
            <Text size="sm" c="#868E96">
              Restaurant Dashboard
            </Text>
          </Group>

          <Group gap="md" align="center">
            <Badge
              color="green"
              variant="light"
              radius="xl"
              size="lg"
              style={{ cursor: 'pointer' }}
            >
              Open
            </Badge>

            <Menu shadow="md" width={180} position="bottom-end">
              <Menu.Target>
                <ActionIcon variant="subtle" color="gray" size="lg" title="Switch view">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                      stroke="#868E96"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </ActionIcon>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Label>Dev — switch view</Menu.Label>
                <Menu.Item onClick={() => switchTo('customer')}>Customer view</Menu.Item>
                <Menu.Item onClick={() => switchTo('admin')}>Admin console</Menu.Item>
                <Menu.Item onClick={() => switchTo('rider')}>Rider view</Menu.Item>
              </Menu.Dropdown>
            </Menu>
          </Group>
        </Group>
      </Box>

      {/* Nav tab strip */}
      <Box
        style={{
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #E9ECEF',
          flexShrink: 0,
        }}
      >
        <Box style={{ display: 'flex', padding: '0 24px' }}>
          {NAV_TABS.map((tab) => {
            const isActive = location.pathname === tab.path ||
              (tab.path === '/restaurant/orders' && location.pathname === '/restaurant');
            return (
              <UnstyledButton
                key={tab.path}
                onClick={() => navigate(tab.path)}
                style={{
                  padding: '14px 0',
                  marginRight: '28px',
                  borderBottom: `2px solid ${isActive ? '#E8590C' : 'transparent'}`,
                  color: isActive ? '#E8590C' : '#5C6168',
                  fontWeight: isActive ? 700 : 500,
                  fontSize: '14px',
                  transition: 'color 0.15s',
                }}
              >
                {tab.label}
              </UnstyledButton>
            );
          })}
        </Box>
      </Box>

      {/* Page content */}
      <Box
        component="main"
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '24px',
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}
