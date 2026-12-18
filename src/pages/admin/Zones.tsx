import { Box, Title, Text } from '@mantine/core';

export function AdminZones() {
  return (
    <Box>
      <Title order={2} mb={4}>Delivery Zones</Title>
      <Text c="dimmed">Define and manage delivery zone boundaries.</Text>
    </Box>
  );
}
