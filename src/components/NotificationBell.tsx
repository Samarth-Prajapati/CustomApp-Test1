import { useState } from 'react';
import { Box, Text, Popover, UnstyledButton, Stack, Group } from '@mantine/core';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { markAllRead } from '@/features/notifications/notificationsSlice';

function BellIcon({ hasUnread }: { hasUnread: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path
        d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0"
        stroke={hasUnread ? '#E8590C' : '#868E96'}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function formatRelative(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function NotificationBell() {
  const dispatch = useAppDispatch();
  const [opened, setOpened] = useState(false);
  const notifications = useAppSelector((s) => s.notifications.notifications).slice(0, 10);
  const unreadCount = notifications.filter((n) => !n.readAt).length;

  return (
    <Popover
      opened={opened}
      onChange={setOpened}
      position="bottom-end"
      shadow="md"
      width={320}
      radius="md"
    >
      <Popover.Target>
        <UnstyledButton
          onClick={() => setOpened((v) => !v)}
          title="Notifications"
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '36px',
            height: '36px',
          }}
        >
          <BellIcon hasUnread={unreadCount > 0} />
          {unreadCount > 0 && (
            <Box
              style={{
                position: 'absolute',
                top: 2,
                right: 2,
                minWidth: '16px',
                height: '16px',
                borderRadius: '999px',
                backgroundColor: '#E8590C',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0 3px',
                border: '1.5px solid #FFFFFF',
              }}
            >
              <Text style={{ color: '#FFFFFF', fontSize: '10px', fontWeight: 700, lineHeight: 1 }}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </Text>
            </Box>
          )}
        </UnstyledButton>
      </Popover.Target>

      <Popover.Dropdown style={{ padding: 0, overflow: 'hidden' }}>
        <Box
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 16px',
            borderBottom: '1px solid #E9ECEF',
          }}
        >
          <Text fw={700} size="sm" style={{ color: '#1A1B1E' }}>Notifications</Text>
          {unreadCount > 0 && (
            <UnstyledButton onClick={() => dispatch(markAllRead())}>
              <Text size="xs" fw={500} style={{ color: '#E8590C' }}>Mark all as read</Text>
            </UnstyledButton>
          )}
        </Box>

        {notifications.length === 0 ? (
          <Box style={{ padding: '32px 16px', textAlign: 'center' }}>
            <Text size="sm" c="#868E96">No notifications yet</Text>
            <Text size="xs" c="#ADB5BD" mt="4px">Order updates will appear here</Text>
          </Box>
        ) : (
          <Box style={{ maxHeight: '360px', overflowY: 'auto' }}>
            <Stack gap={0}>
              {notifications.map((n) => (
                <Box
                  key={n.id}
                  style={{
                    padding: '12px 16px',
                    backgroundColor: n.readAt ? '#FFFFFF' : '#FFF4E6',
                    borderBottom: '1px solid #F8F9FA',
                  }}
                >
                  <Group justify="space-between" align="flex-start" gap="8px" wrap="nowrap">
                    <Box style={{ flex: 1, minWidth: 0 }}>
                      <Text
                        size="sm"
                        fw={n.readAt ? 400 : 600}
                        style={{ color: '#1A1B1E', lineHeight: 1.3 }}
                      >
                        {n.title}
                      </Text>
                      <Text size="xs" c="#5C6168" mt="2px" style={{ lineHeight: 1.4 }}>
                        {n.body}
                      </Text>
                    </Box>
                    <Text
                      size="xs"
                      c="#868E96"
                      style={{ flexShrink: 0, whiteSpace: 'nowrap', marginTop: '1px' }}
                    >
                      {formatRelative(n.createdAt)}
                    </Text>
                  </Group>
                </Box>
              ))}
            </Stack>
          </Box>
        )}
      </Popover.Dropdown>
    </Popover>
  );
}
