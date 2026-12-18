import { Box, Title, Text } from '@mantine/core';

export function CustomerProfile() {
  return (
    <Box p="md">
      <Title order={2} mb="xs">Profile</Title>
      <Text c="dimmed">Manage your account and preferences.</Text>
    </Box>
  );
}
