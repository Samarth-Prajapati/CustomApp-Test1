import type { Conversation, Message } from '@/features/support/supportSlice';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    ...init,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.error ?? `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export function fetchConversations(riderId: string): Promise<Conversation[]> {
  return request<Conversation[]>(`/conversations?riderId=${riderId}`);
}

export function fetchAdminConversations(): Promise<Conversation[]> {
  return request<Conversation[]>('/admin/conversations');
}

export function fetchMessages(conversationId: string): Promise<Message[]> {
  return request<Message[]>(`/conversations/${conversationId}/messages`);
}

export function createConversation(riderId: string, text: string): Promise<Conversation> {
  return request<Conversation>('/conversations', {
    method: 'POST',
    body: JSON.stringify({ riderId, text }),
  });
}

export function postMessage(
  conversationId: string,
  text: string,
  senderRole: 'rider' | 'ops',
): Promise<Message> {
  return request<Message>(`/conversations/${conversationId}/messages`, {
    method: 'POST',
    body: JSON.stringify({ text, senderRole }),
  });
}

export function updateConversationStatus(
  conversationId: string,
  status: 'open' | 'closed',
): Promise<Conversation> {
  return request<Conversation>(`/conversations/${conversationId}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}
