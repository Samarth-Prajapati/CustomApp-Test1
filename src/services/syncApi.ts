async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    ...init,
  });
  if (res.status === 409) {
    // Conflict (e.g. backwards status transition) — treat as resolved, don't retry
    return {} as T;
  }
  if (!res.ok) {
    throw new Error(`Sync failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export function syncDeliveryStatus(
  orderId: string,
  status: string,
  updatedAt: string,
  signal?: AbortSignal,
): Promise<unknown> {
  return request(`/orders/${orderId}`, {
    method: 'PATCH',
    body: JSON.stringify({ status, updatedAt }),
    signal,
  });
}

export function syncLocationUpdate(
  lat: number,
  lng: number,
  timestamp: string,
  signal?: AbortSignal,
): Promise<unknown> {
  return request('/riders/location', {
    method: 'POST',
    body: JSON.stringify({ lat, lng, timestamp }),
    signal,
  });
}
