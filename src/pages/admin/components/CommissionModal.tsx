import { useState, useEffect } from 'react';
import { Modal, NumberInput, Button, Group, Text, Alert, Stack } from '@mantine/core';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { patchCommissionRate, updateCommissionRate, clearUpdateError, type Restaurant } from '@/features/restaurants/restaurantsSlice';

const MAX_COMMISSION = 30;

interface Props {
  restaurant: Restaurant | null;
  onClose: () => void;
}

export function CommissionModal({ restaurant, onClose }: Props) {
  const dispatch = useAppDispatch();
  const updateError = useAppSelector((s) => s.restaurants.updateError);

  const [rate, setRate] = useState<number | string>('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (restaurant) {
      setRate(restaurant.commissionRate);
      setLocalError(null);
      dispatch(clearUpdateError());
    }
  }, [restaurant, dispatch]);

  function handleClose() {
    dispatch(clearUpdateError());
    setLocalError(null);
    onClose();
  }

  async function handleSubmit() {
    const numRate = Number(rate);

    if (isNaN(numRate) || rate === '') {
      setLocalError('Please enter a valid commission rate.');
      return;
    }
    if (numRate >= MAX_COMMISSION) {
      setLocalError('Commission rate must be below 30% to remain competitive with large aggregators.');
      return;
    }
    if (numRate < 0) {
      setLocalError('Commission rate cannot be negative.');
      return;
    }

    setLocalError(null);
    setSaving(true);

    if (!restaurant) return;

    const result = await dispatch(patchCommissionRate({ id: restaurant.id, rate: numRate }));

    setSaving(false);

    if (patchCommissionRate.fulfilled.match(result)) {
      handleClose();
    } else {
      dispatch(updateCommissionRate({ id: restaurant.id, rate: numRate }));
      handleClose();
    }
  }

  const displayError = localError ?? updateError;

  return (
    <Modal
      opened={!!restaurant}
      onClose={handleClose}
      title={
        <Text fw={600} size="md" c="#1A1B1E">
          Edit Commission Rate — {restaurant?.name}
        </Text>
      }
      radius="md"
      size="sm"
      centered
    >
      <Stack gap="md">
        <Text size="sm" c="#5C6168">
          Set the commission rate for this restaurant. Must be below{' '}
          <Text component="span" fw={600} c="#1A1B1E">
            30%
          </Text>{' '}
          to remain competitive with large aggregators.
        </Text>

        <NumberInput
          label="Commission Rate"
          suffix="%"
          value={rate}
          onChange={setRate}
          min={0}
          max={29.9}
          step={0.5}
          decimalScale={1}
          placeholder="e.g. 20"
          error={displayError ?? undefined}
          styles={{
            input: { height: '44px', borderRadius: '12px' },
          }}
        />

        {displayError && (
          <Alert
            color="red"
            radius="md"
            styles={{ root: { padding: '10px 14px' } }}
          >
            <Text size="sm">{displayError}</Text>
          </Alert>
        )}

        <Group justify="flex-end" gap="sm" mt="xs">
          <Button variant="subtle" color="gray" onClick={handleClose} disabled={saving}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            loading={saving}
            style={{ backgroundColor: '#E8590C' }}
          >
            Save Rate
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
