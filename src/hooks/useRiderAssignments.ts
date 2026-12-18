import { useEffect, useState } from 'react';
import { useAppDispatch } from '@/hooks/redux';
import { startAssignmentListener } from '@/services/riderAssignmentsApi';
import type { Order } from '@/features/orders/ordersSlice';

export function useRiderAssignments() {
  const dispatch = useAppDispatch();
  const [newOrder, setNewOrder] = useState<Order | null>(null);

  useEffect(() => {
    return startAssignmentListener(dispatch, setNewOrder);
  }, [dispatch]);

  return { newOrder, clearNewOrder: () => setNewOrder(null) };
}
