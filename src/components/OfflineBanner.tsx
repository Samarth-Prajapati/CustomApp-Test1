import { useEffect, useState } from 'react';
import { Box, Group, Text, Loader } from '@mantine/core';
import { useAppSelector } from '@/hooks/redux';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';

function CloudOffIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path
        d="M18.36 6.64A9 9 0 006.37 17M3 3l18 18M20.49 15.35A5 5 0 0017 7H14.5A9 9 0 004.4 10.07"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path
        d="M20 6L9 17l-5-5"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function OfflineBanner() {
  const { isOnline } = useNetworkStatus();
  const queueLength = useAppSelector((s) => s.offlineQueue.queue.length);
  const isSyncing = useAppSelector((s) => s.offlineQueue.isSyncing);
  const lastSyncedAt = useAppSelector((s) => s.offlineQueue.lastSyncedAt);

  const [justSynced, setJustSynced] = useState(false);
  const [prevQueueLength, setPrevQueueLength] = useState(queueLength);

  useEffect(() => {
    if (prevQueueLength > 0 && queueLength === 0 && isOnline && !isSyncing) {
      setJustSynced(true);
      const timer = setTimeout(() => setJustSynced(false), 3000);
      return () => clearTimeout(timer);
    }
    setPrevQueueLength(queueLength);
  }, [queueLength, isSyncing, isOnline, prevQueueLength, lastSyncedAt]);

  const hidden = isOnline && queueLength === 0 && !isSyncing && !justSynced;
  if (hidden) return null;

  let bgColor = '#F59F00';
  let textColor = '#1A1B1E';
  let message = `You're offline — ${queueLength} update${queueLength !== 1 ? 's' : ''} queued`;
  let icon: React.ReactNode = <CloudOffIcon />;

  if (isSyncing) {
    bgColor = '#1971C2';
    textColor = '#FFFFFF';
    message = `Syncing ${queueLength} update${queueLength !== 1 ? 's' : ''}…`;
    icon = <Loader size={14} color="white" />;
  } else if (justSynced) {
    bgColor = '#2F9E44';
    textColor = '#FFFFFF';
    message = 'All updates synced';
    icon = <CheckIcon />;
  }

  return (
    <Box
      style={{
        backgroundColor: bgColor,
        color: textColor,
        padding: '8px 16px',
        flexShrink: 0,
        transition: 'background-color 0.3s',
      }}
    >
      <Group gap="xs" justify="center" align="center">
        {icon}
        <Text size="xs" fw={600} style={{ color: textColor }}>
          {message}
        </Text>
      </Group>
    </Box>
  );
}
