import { Box, Title, Text } from '@mantine/core';

export function AdminRefunds() {
  return (
    <Box>
      <Title order={2} mb={4}>Refunds</Title>
      <Text c="dimmed">Review and approve refund requests from customers.</Text>
    </Box>
  );
}
