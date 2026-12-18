import { useState } from 'react';
import {
  Box,
  Title,
  Text,
  Badge,
  Table,
  ActionIcon,
  Group,
  Tooltip,
} from '@mantine/core';
import { useAppSelector } from '@/hooks/redux';
import type { Restaurant } from '@/features/restaurants/restaurantsSlice';
import { CommissionModal } from './components/CommissionModal';

function commissionColor(rate: number): string {
  if (rate < 25) return '#2B8A3E';
  if (rate < 30) return '#F59F00';
  return '#E03131';
}

function EditIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path
        d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function AdminRestaurants() {
  const restaurants = useAppSelector((s) => s.restaurants.list);
  const [editing, setEditing] = useState<Restaurant | null>(null);

  const rows = restaurants.map((r) => (
    <Table.Tr key={r.id}>
      <Table.Td>
        <Text size="sm" fw={500} c="#1A1B1E">
          {r.name}
        </Text>
      </Table.Td>
      <Table.Td>
        <Text size="sm" c="#5C6168">
          {r.cuisineType}
        </Text>
      </Table.Td>
      <Table.Td>
        <Text size="sm" fw={600} style={{ color: commissionColor(r.commissionRate) }}>
          {r.commissionRate}%
        </Text>
      </Table.Td>
      <Table.Td>
        <Badge
          variant="light"
          color={r.isActive ? 'green' : 'gray'}
          radius="xl"
          size="sm"
        >
          {r.isActive ? 'Active' : 'Inactive'}
        </Badge>
      </Table.Td>
      <Table.Td>
        <Tooltip label="Edit commission rate" position="left" withArrow>
          <ActionIcon
            variant="subtle"
            color="gray"
            size="sm"
            onClick={() => setEditing(r)}
            aria-label={`Edit commission for ${r.name}`}
          >
            <EditIcon />
          </ActionIcon>
        </Tooltip>
      </Table.Td>
    </Table.Tr>
  ));

  return (
    <Box>
      <Group justify="space-between" align="flex-end" mb="lg">
        <Box>
          <Title order={2} mb={4}>
            Restaurants
          </Title>
          <Text size="sm" c="#5C6168">
            Manage restaurant commission rates. All rates must stay below 30%.
          </Text>
        </Box>
      </Group>

      <Box
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '12px',
          border: '1px solid #E9ECEF',
          boxShadow: '0 2px 8px rgba(26, 27, 30, 0.08)',
          overflow: 'hidden',
        }}
      >
        <Table highlightOnHover>
          <Table.Thead
            style={{ backgroundColor: '#F8F9FA', borderBottom: '1px solid #E9ECEF' }}
          >
            <Table.Tr>
              <Table.Th>
                <Text size="xs" fw={600} c="#5C6168" tt="uppercase" style={{ letterSpacing: '0.05em' }}>
                  Restaurant
                </Text>
              </Table.Th>
              <Table.Th>
                <Text size="xs" fw={600} c="#5C6168" tt="uppercase" style={{ letterSpacing: '0.05em' }}>
                  Cuisine
                </Text>
              </Table.Th>
              <Table.Th>
                <Text size="xs" fw={600} c="#5C6168" tt="uppercase" style={{ letterSpacing: '0.05em' }}>
                  Commission
                </Text>
              </Table.Th>
              <Table.Th>
                <Text size="xs" fw={600} c="#5C6168" tt="uppercase" style={{ letterSpacing: '0.05em' }}>
                  Status
                </Text>
              </Table.Th>
              <Table.Th />
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>{rows}</Table.Tbody>
        </Table>
      </Box>

      <CommissionModal restaurant={editing} onClose={() => setEditing(null)} />
    </Box>
  );
}
