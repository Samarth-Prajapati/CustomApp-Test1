import { Box, Title, Text } from '@mantine/core';

export function AdminReports() {
  return (
    <Box>
      <Title order={2} mb={4}>Reports</Title>
      <Text c="dimmed">View financial reports for commissions, delivery fees, and promotions.</Text>
    </Box>
  );
}
