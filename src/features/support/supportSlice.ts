import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import {
  fetchConversations,
  fetchAdminConversations,
  fetchMessages,
  createConversation,
  postMessage,
} from '@/services/supportApi';

export interface Conversation {
  id: string;
  riderId: string;
  riderName: string;
  orderId?: string;
  status: 'open' | 'closed';
  unreadOpsCount: number;
  lastMessage: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderRole: 'rider' | 'ops';
  text: string;
  timestamp: string;
}

interface SupportState {
  conversations: Conversation[];
  messages: Record<string, Message[]>;
  activeConversationId: string | null;
  sending: boolean;
  sendError: string | null;
}

const MOCK_CONV_ID = 'conv-001';

const mockConversations: Conversation[] = [
  {
    id: MOCK_CONV_ID,
    riderId: 'rider-1',
    riderName: 'Arjun Patil',
    orderId: 'ORD-4821',
    status: 'open',
    unreadOpsCount: 1,
    lastMessage: "I can't find the customer's address.",
    updatedAt: new Date(Date.now() - 4 * 60 * 1000).toISOString(),
  },
];

const mockMessages: Record<string, Message[]> = {
  [MOCK_CONV_ID]: [
    {
      id: 'msg-001',
      conversationId: MOCK_CONV_ID,
      senderRole: 'rider',
      text: "I can't find the customer's address. The pin is in the middle of a field.",
      timestamp: new Date(Date.now() - 4 * 60 * 1000).toISOString(),
    },
    {
      id: 'msg-002',
      conversationId: MOCK_CONV_ID,
      senderRole: 'ops',
      text: "Hi Arjun, we've called the customer. They say to look for the blue gate on Laxmi Road, next to the medical shop. Try that.",
      timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    },
  ],
};

const initialState: SupportState = {
  conversations: mockConversations,
  messages: mockMessages,
  activeConversationId: MOCK_CONV_ID,
  sending: false,
  sendError: null,
};

export const loadConversations = createAsyncThunk(
  'support/loadConversations',
  async (riderId: string) => fetchConversations(riderId),
);

export const loadAdminConversations = createAsyncThunk(
  'support/loadAdminConversations',
  async () => fetchAdminConversations(),
);

export const loadMessages = createAsyncThunk(
  'support/loadMessages',
  async (conversationId: string) => ({ conversationId, messages: await fetchMessages(conversationId) }),
);

export const startConversation = createAsyncThunk(
  'support/startConversation',
  async ({ riderId, text }: { riderId: string; text: string }, { rejectWithValue }) => {
    try {
      return await createConversation(riderId, text);
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to start conversation');
    }
  },
);

export const sendMessage = createAsyncThunk(
  'support/sendMessage',
  async (
    { conversationId, text, senderRole }: { conversationId: string; text: string; senderRole: 'rider' | 'ops' },
    { dispatch, rejectWithValue },
  ) => {
    const optimistic: Message = {
      id: `tmp-${Date.now()}`,
      conversationId,
      senderRole,
      text,
      timestamp: new Date().toISOString(),
    };
    dispatch(addMessage(optimistic));
    try {
      return await postMessage(conversationId, text, senderRole);
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to send message');
    }
  },
);

export const supportSlice = createSlice({
  name: 'support',
  initialState,
  reducers: {
    addMessage(state, action: PayloadAction<Message>) {
      const { conversationId } = action.payload;
      if (!state.messages[conversationId]) state.messages[conversationId] = [];
      state.messages[conversationId].push(action.payload);
      const conv = state.conversations.find((c) => c.id === conversationId);
      if (conv) {
        conv.lastMessage = action.payload.text;
        conv.updatedAt = action.payload.timestamp;
      }
    },
    markConversationRead(state, action: PayloadAction<string>) {
      const conv = state.conversations.find((c) => c.id === action.payload);
      if (conv) conv.unreadOpsCount = 0;
    },
    setConversations(state, action: PayloadAction<Conversation[]>) {
      state.conversations = action.payload;
    },
    setMessages(state, action: PayloadAction<{ conversationId: string; messages: Message[] }>) {
      state.messages[action.payload.conversationId] = action.payload.messages;
    },
    setActiveConversation(state, action: PayloadAction<string | null>) {
      state.activeConversationId = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadConversations.fulfilled, (state, action) => {
        state.conversations = action.payload;
      })
      .addCase(loadAdminConversations.fulfilled, (state, action) => {
        state.conversations = action.payload;
      })
      .addCase(loadMessages.fulfilled, (state, action) => {
        state.messages[action.payload.conversationId] = action.payload.messages;
      })
      .addCase(startConversation.fulfilled, (state, action) => {
        state.conversations.unshift(action.payload);
        state.activeConversationId = action.payload.id;
        state.messages[action.payload.id] = [];
      })
      .addCase(sendMessage.pending, (state) => {
        state.sending = true;
        state.sendError = null;
      })
      .addCase(sendMessage.fulfilled, (state) => {
        state.sending = false;
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.sending = false;
        state.sendError = action.payload as string;
      });
  },
});

export const {
  addMessage,
  markConversationRead,
  setConversations,
  setMessages,
  setActiveConversation,
} = supportSlice.actions;

export default supportSlice.reducer;
