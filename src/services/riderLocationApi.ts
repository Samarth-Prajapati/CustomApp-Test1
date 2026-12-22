export async function postRiderLocation(
  orderId: string,
  lat: number,
  lng: number,
): Promise<void> {
  const res = await fetch('/api/riders/location', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderId, lat, lng, updatedAt: new Date().toISOString() }),
  });
  if (!res.ok) throw new Error(`postRiderLocation failed: ${res.status}`);
}

// Synthetic starting positions near Pune restaurants
const ORDER_START: Record<string, [number, number]> = {
  'ORD-4821': [18.5362, 73.8938],
  'ORD-4822': [18.5176, 73.8407],
};

const DEFAULT_START: [number, number] = [18.52, 73.855];

// Smooth simulation: moves ~0.0002° per tick (roughly 20 m) in a random walk toward the dropoff
export function subscribeRiderLocation(
  orderId: string,
  callback: (lat: number, lng: number) => void,
): () => void {
  const [startLat, startLng] = ORDER_START[orderId] ?? DEFAULT_START;
  let lat = startLat;
  let lng = startLng;

  const id = setInterval(() => {
    lat += (Math.random() - 0.4) * 0.0003;
    lng += (Math.random() - 0.3) * 0.0003;
    callback(lat, lng);
  }, 4000);

  return () => clearInterval(id);
}
