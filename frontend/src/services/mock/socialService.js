import { mockProducts } from './data.js';

const baseNotifications = [
  { id: 'n1', title: 'Welcome to Relife', message: 'Your greener marketplace experience starts now.', read: false, at: Date.now() - 1000 * 60 * 12 },
  { id: 'n2', title: 'Safety reminder', message: 'Meet sellers in public places and verify items before payment.', read: true, at: Date.now() - 1000 * 60 * 60 * 6 },
];

const baseConversations = [
  {
    id: 'c1',
    peer: { name: 'Ahmad', avatar: mockProducts[0]?.seller?.avatar },
    lastMessageAt: Date.now() - 1000 * 60 * 4,
    messages: [
      { id: 'm1', from: 'peer', type: 'text', text: 'Hi! Is the Kindle available?', at: Date.now() - 1000 * 60 * 12 },
      { id: 'm2', from: 'me', type: 'text', text: 'Yes, it is. Want to see more pictures?', at: Date.now() - 1000 * 60 * 9 },
      { id: 'm3', from: 'peer', type: 'text', text: 'Sure. Also, final price?', at: Date.now() - 1000 * 60 * 4 },
    ],
  },
  {
    id: 'c2',
    peer: { name: 'Ali', avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=200&q=70' },
    lastMessageAt: Date.now() - 1000 * 60 * 60 * 24,
    messages: [
      { id: 'm4', from: 'me', type: 'text', text: 'Are you still buying the sofa?', at: Date.now() - 1000 * 60 * 60 * 25 },
      { id: 'm5', from: 'peer', type: 'text', text: 'Yes! Can I pick it up tomorrow evening?', at: Date.now() - 1000 * 60 * 60 * 24 },
    ],
  },
  {
    id: 'c3',
    peer: { name: 'Zara', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=70' },
    lastMessageAt: Date.now() - 1000 * 60 * 60 * 48,
    messages: [
      { id: 'm6', from: 'peer', type: 'text', text: 'Thanks for the quick delivery!', at: Date.now() - 1000 * 60 * 60 * 48 },
    ],
  },
  {
    id: 'c4',
    peer: { name: 'GreenHope NGO', avatar: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=200&q=70' },
    lastMessageAt: Date.now() - 1000 * 60 * 60 * 72,
    messages: [
      { id: 'm7', from: 'me', type: 'text', text: 'I have some winter clothes to donate.', at: Date.now() - 1000 * 60 * 60 * 74 },
      { id: 'm8', from: 'peer', type: 'text', text: 'That is wonderful. Please drop them off at our main branch or we can arrange a pickup.', at: Date.now() - 1000 * 60 * 60 * 72 },
    ],
  },
];

function makeId() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

export const mockSocialService = {
  getNotifications() {
    return baseNotifications;
  },
  getConversations() {
    return baseConversations;
  },
  sendMessage(conversations, { conversationId, text }) {
    return conversations.map((c) => {
      if (c.id !== conversationId) return c;
      const msg = { id: makeId(), from: 'me', type: 'text', text, at: Date.now() };
      return { ...c, lastMessageAt: msg.at, messages: [...c.messages, msg] };
    });
  },
};

