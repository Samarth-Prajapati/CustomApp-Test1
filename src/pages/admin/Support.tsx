import { useState, useEffect, useRef } from 'react';
import { Box, Text, Textarea, Button, Group, Stack, Badge } from '@mantine/core';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import {
  sendMessage,
  setActiveConversation,
  markConversationRead,
  type Conversation,
} from '@/features/support/supportSlice';

function formatRelative(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  return `${Math.floor(mins / 60)}h ago`;
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

function ConversationItem({
  conv,
  isSelected,
  onClick,
}: {
  conv: Conversation;
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <Box
      onClick={onClick}
      style={{
        padding: '14px 16px',
        cursor: 'pointer',
        backgroundColor: isSelected ? '#FFF4E6' : 'transparent',
        borderLeft: isSelected ? '3px solid #E8590C' : '3px solid transparent',
        borderBottom: '1px solid #E9ECEF',
        transition: 'background-color 0.1s',
      }}
    >
      <Group justify="space-between" align="flex-start" wrap="nowrap">
        <Box style={{ flex: 1, minWidth: 0 }}>
          <Group gap="xs" align="center" mb={2}>
            <Text size="sm" fw={600} c="#1A1B1E" style={{ lineHeight: 1.3 }}>
              {conv.riderName}
            </Text>
            {conv.unreadOpsCount > 0 && (
              <Box
                style={{
                  backgroundColor: '#E8590C',
                  color: '#FFFFFF',
                  borderRadius: '999px',
                  fontSize: '10px',
                  fontWeight: 700,
                  minWidth: '16px',
                  height: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0 4px',
                }}
              >
                {conv.unreadOpsCount}
              </Box>
            )}
          </Group>
          {conv.orderId && (
            <Text size="xs" c="#868E96" mb={2}>
              Order #{conv.orderId}
            </Text>
          )}
          <Text
            size="xs"
            c="#5C6168"
            style={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {conv.lastMessage}
          </Text>
        </Box>
        <Box style={{ flexShrink: 0, marginLeft: '8px', textAlign: 'right' }}>
          <Text size="xs" c="#868E96">
            {formatRelative(conv.updatedAt)}
          </Text>
          <Badge
            size="xs"
            variant="light"
            color={conv.status === 'open' ? 'green' : 'gray'}
            radius="xl"
            mt={4}
          >
            {conv.status}
          </Badge>
        </Box>
      </Group>
    </Box>
  );
}

export function AdminSupport() {
  const dispatch = useAppDispatch();
  const conversations = useAppSelector((s) => s.support.conversations);
  const messagesMap = useAppSelector((s) => s.support.messages);
  const activeId = useAppSelector((s) => s.support.activeConversationId);
  const sending = useAppSelector((s) => s.support.sending);

  const activeConv = conversations.find((c) => c.id === activeId) ?? null;
  const messages = activeId ? (messagesMap[activeId] ?? []) : [];

  const [replyText, setReplyText] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  function handleSelectConv(conv: Conversation) {
    dispatch(setActiveConversation(conv.id));
    dispatch(markConversationRead(conv.id));
    setReplyText('');
  }

  async function handleReply() {
    const trimmed = replyText.trim();
    if (!trimmed || !activeId) return;
    setReplyText('');
    dispatch(sendMessage({ conversationId: activeId, text: trimmed, senderRole: 'ops' }));
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleReply();
    }
  }

  return (
    <Box style={{ display: 'flex', height: 'calc(100vh - 56px)', margin: '-32px', overflow: 'hidden' }}>
      {/* Left pane — conversation list */}
      <Box
        style={{
          width: '300px',
          flexShrink: 0,
          borderRight: '1px solid #E9ECEF',
          backgroundColor: '#FFFFFF',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <Box
          style={{
            padding: '16px',
            borderBottom: '1px solid #E9ECEF',
            flexShrink: 0,
          }}
        >
          <Text fw={600} size="md" c="#1A1B1E">
            Rider Support
          </Text>
          <Text size="xs" c="#868E96">
            {conversations.filter((c) => c.status === 'open').length} open conversation
            {conversations.filter((c) => c.status === 'open').length !== 1 ? 's' : ''}
          </Text>
        </Box>

        <Box style={{ flex: 1, overflowY: 'auto' }}>
          {conversations.length === 0 && (
            <Text size="sm" c="#868E96" p="md">
              No conversations yet.
            </Text>
          )}
          {conversations.map((conv) => (
            <ConversationItem
              key={conv.id}
              conv={conv}
              isSelected={conv.id === activeId}
              onClick={() => handleSelectConv(conv)}
            />
          ))}
        </Box>
      </Box>

      {/* Right pane — message thread */}
      <Box
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#FAFAF8',
          overflow: 'hidden',
        }}
      >
        {!activeConv ? (
          <Box
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text size="sm" c="#868E96">
              Select a conversation to view messages.
            </Text>
          </Box>
        ) : (
          <>
            {/* Thread header */}
            <Box
              style={{
                padding: '14px 24px',
                backgroundColor: '#FFFFFF',
                borderBottom: '1px solid #E9ECEF',
                flexShrink: 0,
              }}
            >
              <Text fw={600} size="md" c="#1A1B1E">
                {activeConv.riderName}
              </Text>
              {activeConv.orderId && (
                <Text size="xs" c="#868E96">
                  Order #{activeConv.orderId}
                </Text>
              )}
            </Box>

            {/* Messages */}
            <Box style={{ flex: 1, overflowY: 'auto', padding: '16px 24px' }}>
              <Stack gap="sm">
                {messages.map((msg) => {
                  const isOps = msg.senderRole === 'ops';
                  return (
                    <Box
                      key={msg.id}
                      style={{
                        display: 'flex',
                        justifyContent: isOps ? 'flex-end' : 'flex-start',
                      }}
                    >
                      <Box style={{ maxWidth: '70%' }}>
                        {!isOps && (
                          <Text size="xs" c="#868E96" mb={2} fw={500}>
                            {activeConv.riderName}
                          </Text>
                        )}
                        <Box
                          style={{
                            backgroundColor: isOps ? '#E8590C' : '#FFFFFF',
                            color: isOps ? '#FFFFFF' : '#1A1B1E',
                            borderRadius: isOps ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                            padding: '10px 14px',
                            boxShadow: '0 1px 4px rgba(26,27,30,0.08)',
                            border: isOps ? 'none' : '1px solid #E9ECEF',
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
                          style={{ textAlign: isOps ? 'right' : 'left' }}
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

            {/* Reply input */}
            <Box
              style={{
                padding: '12px 24px',
                backgroundColor: '#FFFFFF',
                borderTop: '1px solid #E9ECEF',
                flexShrink: 0,
              }}
            >
              <Group gap="sm" align="flex-end">
                <Textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.currentTarget.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Reply to rider…"
                  autosize
                  minRows={1}
                  maxRows={4}
                  style={{ flex: 1 }}
                  styles={{
                    input: { borderRadius: '12px', fontSize: '14px' },
                  }}
                />
                <Button
                  onClick={handleReply}
                  loading={sending}
                  disabled={!replyText.trim()}
                  style={{
                    backgroundColor: '#E8590C',
                    height: '44px',
                    borderRadius: '12px',
                  }}
                >
                  Reply
                </Button>
              </Group>
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
}
