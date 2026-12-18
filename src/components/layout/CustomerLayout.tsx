import { Outlet, useNavigate } from 'react-router-dom';
import { Box, Group, Text, ActionIcon, Avatar, Menu } from '@mantine/core';
import { BottomNav } from './BottomNav';
import { NotificationBell } from '@/components/NotificationBell';
import { useAppDispatch } from '@/hooks/redux';
import { setAppMode } from '@/features/appMode/appModeSlice';

function LocationIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"
        fill="#E8590C"
      />
      <circle cx="12" cy="9" r="2.5" fill="white" />
    </svg>
  );
}

export function CustomerLayout() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  function switchTo(mode: 'restaurant' | 'admin' | 'rider') {
    dispatch(setAppMode(mode));
    if (mode === 'restaurant') navigate('/restaurant/orders');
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
      {/* Top header */}
      <Box
        component="header"
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #E9ECEF',
          padding: '12px 16px',
        }}
      >
        <Group justify="space-between" align="center">
          <Group gap="xs" align="center">
            <LocationIcon />
            <Box>
              <Text size="xs" c="#868E96" fw={400} style={{ lineHeight: 1.2 }}>
                Delivering to
              </Text>
              <Group gap={4} align="center">
                <Text size="sm" fw={600} c="#1A1B1E" style={{ lineHeight: 1.3 }}>
                  Pune, MH
                </Text>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                  <path d="M6 9l6 6 6-6" stroke="#1A1B1E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Group>
            </Box>
          </Group>

          <Group gap="sm" align="center">
            <Text
              fw={700}
              size="lg"
              style={{ color: '#E8590C', letterSpacing: '-0.5px' }}
            >
              QuickPlate
            </Text>
          </Group>

          <Group gap="4px" align="center">
            <NotificationBell />
            <Menu shadow="md" width={180} position="bottom-end">
            <Menu.Target>
              <ActionIcon variant="subtle" radius="xl" title="Switch view">
                <Avatar size={32} radius="xl" color="brandOrange">
                  C
                </Avatar>
              </ActionIcon>
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.Label>Dev — switch view</Menu.Label>
              <Menu.Item onClick={() => switchTo('restaurant')}>Restaurant view</Menu.Item>
              <Menu.Item onClick={() => switchTo('admin')}>Admin console</Menu.Item>
              <Menu.Item onClick={() => switchTo('rider')}>Rider view</Menu.Item>
            </Menu.Dropdown>
          </Menu>
          </Group>
        </Group>
      </Box>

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

      <BottomNav />
    </Box>
  );
}
