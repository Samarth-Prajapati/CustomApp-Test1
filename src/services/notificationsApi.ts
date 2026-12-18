interface PushTokenRequest {
  token: string;
  platform: 'web';
}

// Stub — POST /api/notifications/register-token
// Real FCM/Web Push registration requires backend VAPID key endpoint (deferred to US-028).
export async function registerPushToken(token: string): Promise<void> {
  const res = await fetch('/api/notifications/register-token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, platform: 'web' } satisfies PushTokenRequest),
  });
  if (!res.ok) throw new Error(`registerPushToken failed: ${res.status}`);
}
