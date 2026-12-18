import type { Restaurant } from '@/features/restaurants/restaurantsSlice';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    ...init,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const msg =
      body?.error === 'commission_rate_too_high'
        ? 'Commission rate must be below 30% to remain competitive'
        : `Request failed: ${res.status}`;
    throw new Error(msg);
  }
  return res.json() as Promise<T>;
}

export function fetchRestaurants(): Promise<Restaurant[]> {
  return request<Restaurant[]>('/restaurants');
}

export function updateRestaurantCommission(id: string, rate: number): Promise<Restaurant> {
  return request<Restaurant>(`/restaurants/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ commissionRate: rate }),
  });
}
