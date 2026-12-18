import { useEffect, useRef, useState } from 'react';
import { Box, Text, Textarea, Button, Group, Stack } from '@mantine/core';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import {
  sendMessage,
  startConversation,
  markConversationRead,
} from '@/features/support/supportSlice';

const QUICK_ISSUES = [
  "Can't find address",
  'Vehicle issue',
  'Customer not responding',
  'Restaurant not ready',
  'Wrong order',
];

const MOCK_RIDER_ID = 'rider-1';

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

export function RiderSupport() {
  const dispatch = useAppDispatch();
  const conversations = useAppSelector((s) => s.support.conversations);
  const messagesMap = useAppSelector((s) => s.support.messages);
  const sending = useAppSelector((s) => s.support.sending);

  const activeConv = conversations.find((c) => c.status === 'open' && c.riderId === MOCK_RIDER_ID)
    ?? conversations[0]
    ?? null;

  const messages = activeConv ? (messagesMap[activeConv.id] ?? []) : [];

  const [text, setText] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeConv) dispatch(markConversationRead(activeConv.id));
  }, [activeConv, dispatch]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  async function handleSend() {
    const trimmed = text.trim();
    if (!trimmed) return;
    setText('');

    if (activeConv) {
      dispatch(sendMessage({ conversationId: activeConv.id, text: trimmed, senderRole: 'rider' }));
    } else {
      dispatch(startConversation({ riderId: MOCK_RIDER_ID, text: trimmed }));
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <Box
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: 'calc(100dvh - 56px - 64px)',
        backgroundColor: '#FAFAF8',
      }}
    >
      {/* Header */}
      <Box
        style={{
          padding: '12px 16px',
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #E9ECEF',
          flexShrink: 0,
        }}
      >
        <Text fw={600} size="md" c="#1A1B1E">
          Support
        </Text>
        <Text size="xs" c="#868E96">
          {activeConv ? `Order #${activeConv.orderId ?? 'General'}` : 'Send a message to reach operations'}
        </Text>
      </Box>

      {/* Message thread */}
      <Box style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
        {messages.length === 0 && (
          <Box
            style={{
              textAlign: 'center',
              marginTop: '48px',
            }}
          >
            <Text size="sm" c="#868E96">
              No messages yet. Use the quick issues below or type your problem.
            </Text>
          </Box>
        )}

        <Stack gap="sm">
          {messages.map((msg) => {
            const isRider = msg.senderRole === 'rider';
            return (
              <Box
                key={msg.id}
                style={{
                  display: 'flex',
                  justifyContent: isRider ? 'flex-end' : 'flex-start',
                }}
              >
                <Box style={{ maxWidth: '75%' }}>
                  {!isRider && (
                    <Text size="xs" c="#868E96" mb={2} fw={500}>
                      Ops
                    </Text>
                  )}
                  <Box
                    style={{
                      backgroundColor: isRider ? '#E8590C' : '#F8F9FA',
                      color: isRider ? '#FFFFFF' : '#1A1B1E',
                      borderRadius: isRider ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                      padding: '10px 14px',
                      boxShadow: '0 1px 4px rgba(26,27,30,0.08)',
                    }}
                  >
                    <Text size="sm" style={{ lineHeight: 1.5 }}>
                      {msg.text}
                    </Text>
                  </Box>
                  <Text
                    size="xs"
                    c="#868E96"
                    mt={2}
                    style={{ textAlign: isRider ? 'right' : 'left' }}
                  >
                    {formatTime(msg.timestamp)}
                  </Text>
                </Box>
              </Box>
            );
          })}
          <div ref={bottomRef} />
        </Stack>
      </Box>

      {/* Input area */}
      <Box
        style={{
          backgroundColor: '#FFFFFF',
          borderTop: '1px solid #E9ECEF',
          padding: '12px 16px',
          flexShrink: 0,
        }}
      >
        {/* Quick-issue chips */}
        <Box
          style={{
            display: 'flex',
            gap: '8px',
            flexWrap: 'nowrap',
            overflowX: 'auto',
            paddingBottom: '10px',
            scrollbarWidth: 'none',
          }}
        >
          {QUICK_ISSUES.map((issue) => (
            <Box
              key={issue}
              onClick={() => setText(issue)}
              style={{
                flexShrink: 0,
                backgroundColor: '#FFF4E6',
                color: '#E8590C',
                borderRadius: '999px',
                padding: '4px 12px',
                fontSize: '12px',
                fontWeight: 500,
                cursor: 'pointer',
                border: '1px solid #FFD8C0',
                whiteSpace: 'nowrap',
              }}
            >
              {issue}
            </Box>
          ))}
        </Box>

        <Group gap="sm" align="flex-end">
          <Textarea
            value={text}
            onChange={(e) => setText(e.currentTarget.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe your issue…"
            autosize
            minRows={1}
            maxRows={4}
            style={{ flex: 1 }}
            styles={{
              input: { borderRadius: '12px', fontSize: '14px' },
            }}
          />
          <Button
            onClick={handleSend}
            loading={sending}
            disabled={!text.trim()}
            style={{
              backgroundColor: '#E8590C',
              height: '44px',
              borderRadius: '12px',
              paddingLeft: '16px',
              paddingRight: '16px',
            }}
          >
            Send
          </Button>
        </Group>
      </Box>
    </Box>
  );
}
