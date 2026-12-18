import { Box, Title, Text } from '@mantine/core';

export function AdminPricing() {
  return (
    <Box>
      <Title order={2} mb={4}>Pricing</Title>
      <Text c="dimmed">Manage delivery fees and commission pricing strategies.</Text>
    </Box>
  );
}
