import { Box, Title, Text } from '@mantine/core';

export function RiderProfile() {
  return (
    <Box p="md">
      <Title order={2} mb="xs">Profile</Title>
      <Text c="dimmed">Your rider profile and account settings.</Text>
    </Box>
  );
}
