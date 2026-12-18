import { Outlet, useNavigate } from 'react-router-dom';
import { Box, Group, Text, ActionIcon, Menu } from '@mantine/core';
import { AdminSidebar } from './AdminSidebar';
import { useAppDispatch } from '@/hooks/redux';
import { setAppMode } from '@/features/appMode/appModeSlice';

export function AdminLayout() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  function switchTo(mode: 'customer' | 'restaurant' | 'rider') {
    dispatch(setAppMode(mode));
    if (mode === 'customer') navigate('/customer/home');
    else if (mode === 'restaurant') navigate('/restaurant/orders');
    else navigate('/rider/deliveries');
  }

  return (
    <Box style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      {/* Top bar */}
      <Box
        component="header"
        style={{
          backgroundColor: '#1A1B1E',
          borderBottom: '1px solid #373A40',
          padding: '0 24px',
          height: '56px',
          display: 'flex',
          alignItems: 'center',
          flexShrink: 0,
          zIndex: 10,
        }}
      >
        <Group justify="space-between" align="center" style={{ width: '100%' }}>
          <Group gap="sm" align="center">
            <Text fw={700} size="lg" style={{ color: '#E8590C', letterSpacing: '-0.5px' }}>
              QuickPlate
            </Text>
            <Box
              style={{
                width: '1px',
                height: '16px',
                backgroundColor: '#373A40',
              }}
            />
            <Text size="sm" fw={500} style={{ color: '#868E96' }}>
              Admin Console
            </Text>
          </Group>

          <Menu shadow="md" width={180} position="bottom-end">
            <Menu.Target>
              <ActionIcon variant="subtle" color="gray" size="lg" title="Switch view">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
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
              <Menu.Item onClick={() => switchTo('restaurant')}>Restaurant view</Menu.Item>
              <Menu.Item onClick={() => switchTo('rider')}>Rider view</Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </Group>
      </Box>

      {/* Body: sidebar + content */}
      <Box style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        <AdminSidebar />

        <Box
          component="main"
          style={{
            flex: 1,
            overflowY: 'auto',
            backgroundColor: '#FAFAF8',
            padding: '32px',
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
