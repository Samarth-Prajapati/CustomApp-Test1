export async function patchMenuItemAvailability(
  restaurantId: string,
  itemId: string,
  isAvailable: boolean,
): Promise<void> {
  const res = await fetch(
    `/api/restaurants/${encodeURIComponent(restaurantId)}/menu-items/${encodeURIComponent(itemId)}`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isAvailable }),
    },
  );
  if (!res.ok) throw new Error(`patchMenuItemAvailability failed: ${res.status}`);
}
