import type { CustomerRestaurant, CustomerMenuItem } from '@/features/customerRestaurants/customerRestaurantsSlice';

export async function fetchCustomerRestaurants(zone: string): Promise<CustomerRestaurant[]> {
  const res = await fetch(`/api/restaurants?zone=${encodeURIComponent(zone)}`);
  if (!res.ok) throw new Error(`fetchCustomerRestaurants failed: ${res.status}`);
  return res.json() as Promise<CustomerRestaurant[]>;
}

export async function fetchRestaurantMenu(restaurantId: string): Promise<CustomerMenuItem[]> {
  const res = await fetch(`/api/restaurants/${encodeURIComponent(restaurantId)}/menu`);
  if (!res.ok) throw new Error(`fetchRestaurantMenu failed: ${res.status}`);
  return res.json() as Promise<CustomerMenuItem[]>;
}
