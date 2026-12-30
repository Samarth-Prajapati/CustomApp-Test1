import { Outlet } from 'react-router-dom';
import { Box } from '@mantine/core';
import { BottomNav } from './BottomNav';
import { NotificationBell } from '@/components/NotificationBell';
import { useActiveOrderStream } from '@/hooks/useActiveOrderStream';
import { useAppSelector } from '@/hooks/redux';

export function CustomerLayout() {
  useActiveOrderStream();

  const unreadCount = useAppSelector(
    (s) => s.notifications.notifications.filter((n) => !n.readAt).length,
  );

  return (
    <Box
      style={{
        minHeight: '100dvh',
        backgroundColor: '#18191F',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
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

      {/* Floating notification bell — surfaces above BottomNav only when there are unread items */}
      {unreadCount > 0 && (
        <Box
          style={{
            position: 'fixed',
            bottom: '80px',
            right: '12px',
            zIndex: 90,
            backgroundColor: '#FFFFFF',
            borderRadius: '50%',
            width: '44px',
            height: '44px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 16px rgba(26,27,30,0.20)',
          }}
        >
          <NotificationBell />
        </Box>
      )}

      <BottomNav />
    </Box>
  );
}
