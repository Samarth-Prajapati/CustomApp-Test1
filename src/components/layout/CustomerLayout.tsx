import { Outlet } from 'react-router-dom';
import { Box } from '@mantine/core';
import { BottomNav } from './BottomNav';

export function CustomerLayout() {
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
      <BottomNav />
    </Box>
  );
}
