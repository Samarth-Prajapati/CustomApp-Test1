import { Box, Title, Text } from '@mantine/core';

export function CustomerSearch() {
  return (
    <Box p="md">
      <Title order={2} mb="xs">Search</Title>
      <Text c="dimmed">Find restaurants and dishes.</Text>
    </Box>
  );
}
