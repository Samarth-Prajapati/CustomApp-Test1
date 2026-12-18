import { Outlet, useNavigate } from 'react-router-dom';
import { Box, Group, Text, Menu, ActionIcon } from '@mantine/core';
import { RiderBottomNav } from './RiderBottomNav';
import { OfflineBanner } from '@/components/OfflineBanner';
import { useAppDispatch } from '@/hooks/redux';
import { setAppMode } from '@/features/appMode/appModeSlice';
import { useOfflineSync } from '@/hooks/useOfflineSync';

export function RiderLayout() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  useOfflineSync();

  function switchTo(mode: 'customer' | 'restaurant' | 'admin') {
    dispatch(setAppMode(mode));
    if (mode === 'customer') navigate('/customer/home');
    else if (mode === 'restaurant') navigate('/restaurant/orders');
    else navigate('/admin/restaurants');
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
          padding: '0 16px',
          height: '56px',
          display: 'flex',
          alignItems: 'center',
          flexShrink: 0,
        }}
      >
        <Group justify="space-between" align="center" style={{ width: '100%' }}>
          <Group gap="xs" align="center">
            <Text fw={700} size="md" style={{ color: '#E8590C', letterSpacing: '-0.5px' }}>
              QuickPlate
            </Text>
            <Box style={{ width: '1px', height: '14px', backgroundColor: '#373A40' }} />
            <Text size="sm" fw={500} style={{ color: '#868E96' }}>
              Rider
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
              <Menu.Item onClick={() => switchTo('admin')}>Admin console</Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </Group>
      </Box>

      <OfflineBanner />

      {/* Page content */}
      <Box
        component="main"
        style={{
          flex: 1,
          overflowY: 'auto',
          paddingBottom: '64px',
        }}
      >
        <Outlet />
      </Box>

      <RiderBottomNav />
    </Box>
  );
}
