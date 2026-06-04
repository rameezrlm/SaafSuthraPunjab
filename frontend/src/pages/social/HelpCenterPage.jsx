import React, { useState, useEffect } from 'react';
import {
  Search, MessageSquare, ChevronRight, LifeBuoy, Bell, Star,
  ShieldCheck, Scale, Package, Hash, TrendingUp, Car, UserCircle,
  FileText, CreditCard, MessageCircle, ShoppingCart, Info, X,
  Clock, ChevronDown, ChevronUp, AlertCircle, Plus, Send, Check, HelpCircle, Heart
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';

/* ─── Support Articles Data ────────────────────────────────────────── */
const categories = [
  {
    title: 'Donation & NGO Hub',
    Icon: Heart,
    desc: 'Pickups, urgent requests, and success story guidelines',
    articles: [
      { id: 'dh1', title: 'How can an NGO request a pickup?', body: 'When viewing any donated item, approved NGOs can click the "Request Pickup" button. This instantly opens an in-app chat thread with the donor to coordinate location, timings, and transportation details.' },
      { id: 'dh2', title: 'How to post an urgent donation request?', body: 'NGOs can go to the Urgent Requests tab in the Donations Hub and click "Post Request". Fill in the required item description, category, and quantity. Donors will see this immediately on their dashboard.' },
      { id: 'dh3', title: 'What is the success story wall?', body: 'The Impact & Success Stories wall allows approved NGOs to share photo and text updates of how donations helped local families. Posting stories builds community trust and automatically notifies the original donors!' },
    ],
  },
  {
    title: 'Account & Verification',
    Icon: UserCircle,
    desc: 'Profile setups, NGO verification, and security options',
    articles: [
      { id: 'av1', title: 'Why is my NGO status pending?', body: 'To maintain platform safety, our administration team manually reviews all NGO registration documents within 24-48 hours. Once verified, your full dashboard unlocks.' },
      { id: 'av2', title: 'How to change my contact number?', body: 'Go to Settings → Account settings. Enter your new phone number and verify it via the OTP code sent directly to your device.' },
      { id: 'av3', title: 'Enabling Two-Factor Authentication', body: 'Enhance your security under Settings → Security → 2FA. We support both SMS verification and Authenticator Apps (Google Authenticator or Authy).' },
    ],
  },
  {
    title: 'Marketplace & Limits',
    Icon: ShoppingCart,
    desc: 'Listing limits, buying steps, and ad rejections',
    articles: [
      { id: 'ml1', title: 'What are the free ad limits?', body: 'Standard accounts can post up to 10 active free ads at a time. To post more, you can either upgrade to a Business Package or mark old items as sold.' },
      { id: 'ml2', title: 'Tips for safe in-person transactions', body: 'Always meet buyers/sellers in well-lit public areas (like shopping malls or cafes). Inspect the item thoroughly before paying, and use digital bank transfers where possible.' },
      { id: 'ml3', title: 'Why was my listing rejected?', body: 'Listing rejections usually occur due to wrong categorization, blurred images, or listing prohibited items. You can review the reason under "My Ads" and edit to resubmit.' },
    ],
  },
  {
    title: 'Payments & Wallet',
    Icon: CreditCard,
    desc: 'Wallet operations, transaction logs, and billing issues',
    articles: [
      { id: 'pw1', title: 'How to top up my Relife Wallet?', body: 'Open your Wallet panel, enter the desired amount, and choose your payment method (JazzCash, EasyPaisa, or Debit/Credit card). Top-ups reflect instantly.' },
      { id: 'pw2', title: 'How do I download tax invoices?', body: 'Go to Profile → Transactions. Tap on any past payment invoice and click "Download PDF" to save it for your records.' },
    ],
  },
];

export function HelpCenterPage() {
  const { user, role } = useAuth();
  const { pushToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState(null);
  
  // Support Tickets State
  const [tickets, setTickets] = useState([]);
  const [ticketCategory, setTicketCategory] = useState('Technical Issue');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [ticketPriority, setTicketPriority] = useState('Medium');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [replyMessage, setReplyMessage] = useState('');

  // Load tickets on mount
  useEffect(() => {
    const saved = localStorage.getItem('relife_support_tickets');
    if (saved) {
      setTickets(JSON.parse(saved));
    } else {
      // Default initial welcome ticket
      const initialTicket = {
        id: 'TKT-8241',
        category: 'Account Verification',
        subject: 'Welcome to Relife Support Center!',
        priority: 'Low',
        status: 'Resolved',
        createdAt: new Date(Date.now() - 3600000 * 24).toISOString(), // 1 day ago
        messages: [
          {
            sender: 'user',
            text: 'Hello! I just joined Relife and wanted to explore how the support portal works.',
            time: new Date(Date.now() - 3600000 * 24).toISOString()
          },
          {
            sender: 'bot',
            text: 'Welcome to Relife! Our automated Support Assistant is active 24/7. You can search our FAQs on the left or submit a ticket here to chat with our operations team directly.',
            time: new Date(Date.now() - 3600000 * 23.5).toISOString()
          }
        ]
      };
      setTickets([initialTicket]);
      localStorage.setItem('relife_support_tickets', JSON.stringify([initialTicket]));
    }
  }, []);

  // Save tickets helper
  const saveTickets = (updated) => {
    setTickets(updated);
    localStorage.setItem('relife_support_tickets', JSON.stringify(updated));
  };

  // Submit new ticket
  const handleSubmitTicket = (e) => {
    e.preventDefault();
    if (!ticketSubject.trim() || !ticketMessage.trim()) {
      pushToast({ type: 'warning', title: 'Incomplete Form', message: 'Please provide both a subject and details.' });
      return;
    }

    const tktId = `TKT-${Math.floor(1000 + Math.random() * 9000)}`;
    const newTicket = {
      id: tktId,
      category: ticketCategory,
      subject: ticketSubject,
      priority: ticketPriority,
      status: 'Open',
      createdAt: new Date().toISOString(),
      messages: [
        {
          sender: 'user',
          text: ticketMessage,
          time: new Date().toISOString()
        }
      ]
    };

    const updated = [newTicket, ...tickets];
    saveTickets(updated);

    // Reset Form
    setTicketSubject('');
    setTicketMessage('');
    pushToast({ type: 'success', title: 'Ticket Created', message: `Ticket ${tktId} raised successfully.` });

    // Trigger bot auto-response after 1.5 seconds
    setTimeout(() => {
      const botsReply = {
        sender: 'bot',
        text: `Hello! We have received your query regarding "${ticketCategory}". Our support team has logged this request under ID ${tktId}. An agent will review and follow up shortly. Feel free to type additional details in this chat thread!`,
        time: new Date().toISOString()
      };
      
      const savedTickets = JSON.parse(localStorage.getItem('relife_support_tickets') || '[]');
      const target = savedTickets.map(t => {
        if (t.id === tktId) {
          return {
            ...t,
            messages: [...t.messages, botsReply]
          };
        }
        return t;
      });
      saveTickets(target);

      // If the user is currently looking at this new ticket, refresh the details view
      setSelectedTicket(prev => {
        if (prev && prev.id === tktId) {
          return {
            ...prev,
            messages: [...prev.messages, botsReply]
          };
        }
        return prev;
      });
    }, 1500);
  };

  // Submit message reply to active ticket
  const handleSendReply = (e) => {
    e.preventDefault();
    if (!replyMessage.trim() || !selectedTicket) return;

    const userMsg = {
      sender: 'user',
      text: replyMessage,
      time: new Date().toISOString()
    };

    const updatedMessages = [...selectedTicket.messages, userMsg];
    const updatedTicket = { ...selectedTicket, messages: updatedMessages };

    const updatedTickets = tickets.map(t => t.id === selectedTicket.id ? updatedTicket : t);
    saveTickets(updatedTickets);
    setSelectedTicket(updatedTicket);
    setReplyMessage('');

    // Trigger smart bot followup after 2 seconds
    setTimeout(() => {
      const botsReply = {
        sender: 'bot',
        text: `Your message has been successfully synced with our support desk. An operations officer will respond to this thread soon. Status: ${selectedTicket.priority} Priority Queue.`,
        time: new Date().toISOString()
      };

      const freshTickets = JSON.parse(localStorage.getItem('relife_support_tickets') || '[]');
      const target = freshTickets.map(t => {
        if (t.id === selectedTicket.id) {
          return {
            ...t,
            messages: [...t.messages, botsReply]
          };
        }
        return t;
      });
      saveTickets(target);

      setSelectedTicket(prev => {
        if (prev && prev.id === selectedTicket.id) {
          return {
            ...prev,
            messages: [...prev.messages, botsReply]
          };
        }
        return prev;
      });
    }, 2000);
  };

  // Close ticket helper
  const handleCloseTicket = (tktId) => {
    const updated = tickets.map(t => {
      if (t.id === tktId) {
        return { ...t, status: 'Resolved' };
      }
      return t;
    });
    saveTickets(updated);
    if (selectedTicket && selectedTicket.id === tktId) {
      setSelectedTicket({ ...selectedTicket, status: 'Resolved' });
    }
    pushToast({ type: 'info', title: 'Ticket Resolved', message: 'Support ticket marked as resolved.' });
  };

  // Search filter articles
  const filteredArticles = categories.flatMap(cat => 
    cat.articles.filter(art => 
      art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      art.body.toLowerCase().includes(searchQuery.toLowerCase())
    ).map(art => ({ ...art, catTitle: cat.title }))
  );

  return (
    <div className="max-w-7xl mx-auto pb-20 px-4 sm:px-0 space-y-6">
      
      {/* ── Page Header ── */}
      <header className="card bg-[#f0fdf7]/60 p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-lg bg-white border border-[#d0ede0] flex items-center justify-center text-[#23b26d]">
              <LifeBuoy className="h-6 w-6 animate-spin-slow" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#002f34]">Support Center</h1>
              <p className="mt-1 text-sm text-[#6e6e6e] font-semibold">
                Get instant answers, search our knowledge base, or submit support tickets to our operations team.
              </p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <div className="h-2.5 w-2.5 rounded-full bg-[#23b26d] animate-pulse" />
            <span className="text-[11px] font-bold text-[#23b26d] uppercase tracking-wider">Support Desk Online</span>
          </div>
        </div>
      </header>

      {/* ── Main Two-Column Layout ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* ── LEFT COLUMN: FAQ & Article Directory (7 Cols) ── */}
        <div className="lg:col-span-7 space-y-5">
          
          {/* Search Box */}
          <div className="bg-white border border-[#f0f0f0] p-4 rounded-xl shadow-sm">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#23b26d]" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search FAQs, guidelines, or keywords..."
                className="w-full h-12 pl-12 pr-4 rounded-xl border border-[#d0ede0] bg-white focus:outline-none focus:ring-2 focus:ring-[#23b26d]-400/20 font-medium text-[#002f34] transition text-[14px]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-[#bbb] hover:text-[#444] transition"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Search Results / Directory */}
          {searchQuery ? (
            <div className="bg-white border border-[#f0f0f0] rounded-xl shadow-sm overflow-hidden p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[#f5f5f5] pb-3 mb-2">
                <h2 className="text-sm font-bold text-[#002f34]">Search Results ({filteredArticles.length})</h2>
                <button onClick={() => setSearchQuery('')} className="text-[12px] font-bold text-[#23b26d] hover:underline">
                  Show all topics
                </button>
              </div>

              {filteredArticles.length === 0 ? (
                <div className="text-center py-10 text-[#bbb]">
                  <HelpCircle className="h-10 w-10 mx-auto mb-2 opacity-50" />
                  <p className="text-sm font-bold">No matching articles found</p>
                  <p className="text-xs mt-0.5">Try searching for other terms like "pickup", "OTP", or "verification".</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredArticles.map(art => (
                    <div key={art.id} className="p-4 rounded-xl border border-[#f0f0f0] hover:border-[#23b26d] bg-[#fafafa]/40 transition duration-200">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#23b26d] mb-1">{art.catTitle}</div>
                      <h3 className="text-sm font-bold text-[#002f34]">{art.title}</h3>
                      <p className="text-[13px] text-[#6e6e6e] mt-1.5 leading-relaxed font-medium">{art.body}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* Browse categories */
            <div className="space-y-4">
              {categories.map((cat, idx) => {
                const { title, Icon, desc, articles } = cat;
                const isSelected = activeCategory === idx;
                return (
                  <div
                    key={idx}
                    className="bg-white border border-[#f0f0f0] rounded-xl shadow-sm overflow-hidden transition-all duration-200"
                  >
                    <button
                      onClick={() => setActiveCategory(isSelected ? null : idx)}
                      className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#f0fdf7]/30 transition"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-lg bg-[#f0fdf7] text-[#23b26d] border border-[#e8e8e8] flex items-center justify-center shrink-0">
                          <Icon className="h-4.5 w-4.5" />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-[#002f34]">{title}</h3>
                          <p className="text-[11px] text-[#999] font-medium mt-0.5">{desc}</p>
                        </div>
                      </div>
                      <ChevronRight className={`h-4 w-4 text-[#bbb] transition-transform duration-200 ${isSelected ? 'rotate-90 text-[#23b26d]' : ''}`} />
                    </button>

                    {isSelected && (
                      <div className="border-t border-[#f5f5f5] bg-[#fafafa]/30 divide-y divide-[#f5f5f5] px-5 py-2">
                        {articles.map((art, aIdx) => (
                          <div key={aIdx} className="py-4 first:pt-2 last:pb-2">
                            <h4 className="text-sm font-bold text-[#002f34] flex items-center gap-1.5">
                              <span className="h-1.5 w-1.5 bg-[#23b26d] rounded-full shrink-0" />
                              {art.title}
                            </h4>
                            <p className="text-[13px] text-[#6e6e6e] mt-1.5 leading-relaxed font-medium pl-3">
                              {art.body}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Guidelines Banner */}
          <div className="bg-gradient-to-r from-[#23b26d] to-teal-700 text-white rounded-xl p-5 shadow-sm flex items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="text-sm font-bold">Need Premium Phone Support?</h4>
              <p className="text-xs text-white/90 font-medium">
                Our support team is available Mon-Sat (9:00 AM - 6:00 PM) at <strong>0800-RELIFE</strong>.
              </p>
            </div>
            <a
              href="mailto:support@relife.pk"
              className="px-4 py-2 bg-white text-[#23b26d] hover:bg-emerald-50 font-bold text-xs rounded-xl shrink-0 transition"
            >
              Email Support
            </a>
          </div>

        </div>

        {/* ── RIGHT COLUMN: Submit Ticket & Support Vault (5 Cols) ── */}
        <div className="lg:col-span-5 space-y-6">

          {/* Ticket Details / Chat Modal Overlay */}
          {selectedTicket ? (
            <div className="bg-white border border-[#e8ede9] rounded-xl shadow-md overflow-hidden flex flex-col h-[520px] transition duration-300 animate-fadeIn">
              {/* Header */}
              <div className="px-5 py-4 border-b border-[#f0f0f0] bg-[#f0fdf7] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-[#23b26d] bg-white border border-[#d0ede0] rounded-lg px-2 py-0.5">
                    {selectedTicket.id}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#002f34] truncate">{selectedTicket.subject}</h3>
                    <p className="text-[10px] text-[#999] font-medium leading-none mt-0.5">{selectedTicket.category}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedTicket(null)}
                  className="h-7 w-7 rounded-full bg-white hover:bg-slate-50 flex items-center justify-center border border-[#e8e8e8] text-[#888] hover:text-[#444] transition shadow-sm"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Chat Messages Logs */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#fafafa]">
                {selectedTicket.messages.map((msg, mIdx) => {
                  const isBot = msg.sender === 'bot';
                  return (
                    <div
                      key={mIdx}
                      className={`flex ${isBot ? 'justify-start' : 'justify-end'}`}
                    >
                      <div className={`max-w-[80%] rounded-xl px-3.5 py-2 text-[13px] leading-relaxed shadow-sm font-medium ${
                        isBot
                          ? 'bg-white text-[#444] rounded-tl-none border border-[#f0f0f0]'
                          : 'bg-[#23b26d] text-white rounded-tr-none'
                      }`}>
                        <div className="text-[9px] font-bold opacity-60 mb-0.5 uppercase tracking-wider text-right">
                          {isBot ? 'Relife Support Assistant' : 'You'}
                        </div>
                        <div>{msg.text}</div>
                        <div className="text-[9px] opacity-40 text-right mt-1">
                          {new Date(msg.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Message Reply Form */}
              {selectedTicket.status !== 'Resolved' ? (
                <form onSubmit={handleSendReply} className="p-3 border-t border-[#f0f0f0] bg-white flex gap-2">
                  <input
                    type="text"
                    value={replyMessage}
                    onChange={e => setReplyMessage(e.target.value)}
                    placeholder="Type follow-up details..."
                    className="flex-1 h-10 px-3.5 rounded-xl border border-[#e8e8e8] text-[13px] font-medium focus:outline-none focus:border-[#23b26d]"
                    required
                  />
                  <button
                    type="submit"
                    className="h-10 w-10 bg-[#23b26d] hover:bg-[#1a9058] text-white rounded-xl flex items-center justify-center transition shrink-0 active:scale-95 shadow-sm"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCloseTicket(selectedTicket.id)}
                    className="h-10 px-3 bg-[#fafafa] hover:bg-[#f0f0f0] border border-[#e8e8e8] text-[12px] font-bold rounded-xl transition shrink-0 text-slate-600 hover:text-slate-900"
                    title="Mark as Resolved"
                  >
                    Close
                  </button>
                </form>
              ) : (
                <div className="p-4 border-t border-[#f0f0f0] bg-[#f0fdf7]/40 text-center text-xs font-bold text-emerald-800">
                  ✅ Support Ticket Marked as Resolved.
                </div>
              )}
            </div>
          ) : (
            /* Submit New Ticket Form */
            <div className="bg-white border border-[#f0f0f0] p-6 rounded-xl shadow-sm space-y-4">
              <div>
                <h3 className="text-[16px] font-bold text-[#002f34] tracking-tight">Submit a Support Ticket</h3>
                <p className="text-[11px] text-[#999] font-medium mt-0.5">Need custom help? File a support ticket to chat with an agent.</p>
              </div>

              <form onSubmit={handleSubmitTicket} className="space-y-4">
                {/* Category Selection */}
                <div>
                  <label className="block text-[11px] font-bold text-[#444] mb-1.5 uppercase tracking-wider">Ticket Category</label>
                  <select
                    value={ticketCategory}
                    onChange={e => setTicketCategory(e.target.value)}
                    className="w-full h-10 rounded-xl border border-[#e8e8e8] px-3 text-[13px] font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20 transition"
                  >
                    <option value="Technical Issue">Technical Issue</option>
                    <option value="Account Verification">Account Verification</option>
                    <option value="Donation Pickup">Donation Pickup</option>
                    <option value="Listing Issue">Listing Issue</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* Priority */}
                <div>
                  <label className="block text-[11px] font-bold text-[#444] mb-1.5 uppercase tracking-wider">Urgency Level</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['Low', 'Medium', 'High'].map(prio => (
                      <button
                        key={prio}
                        type="button"
                        onClick={() => setTicketPriority(prio)}
                        className={`h-9 text-xs font-bold rounded-xl border transition flex items-center justify-center gap-1.5 ${
                          ticketPriority === prio
                            ? 'bg-[#23b26d] border-[#23b26d] text-white shadow-sm'
                            : 'bg-white border-[#e8e8e8] text-[#6e6e6e] hover:bg-[#fafafa]'
                        }`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${
                          prio === 'Low' ? 'bg-emerald-400' : prio === 'Medium' ? 'bg-amber-400' : 'bg-rose-400'
                        } ${ticketPriority === prio ? 'bg-white' : ''}`} />
                        {prio}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Subject */}
                <div>
                  <label className="block text-[11px] font-bold text-[#444] mb-1.5 uppercase tracking-wider">Subject</label>
                  <input
                    type="text"
                    value={ticketSubject}
                    onChange={e => setTicketSubject(e.target.value)}
                    placeholder="e.g., Unable to request pick-up on furniture"
                    className="w-full h-10 rounded-xl border border-[#e8e8e8] px-3.5 text-[13px] font-medium focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20 bg-white"
                    required
                  />
                </div>

                {/* Message Details */}
                <div>
                  <label className="block text-[11px] font-bold text-[#444] mb-1.5 uppercase tracking-wider">Issue Description</label>
                  <textarea
                    value={ticketMessage}
                    onChange={e => setTicketMessage(e.target.value)}
                    placeholder="Please explain your issue in detail. If referencing a specific listing, please mention the title..."
                    rows={4}
                    className="w-full rounded-xl border border-[#e8e8e8] p-3.5 text-[13px] font-medium focus:outline-none focus:ring-2 focus:ring-[#23b26d]/20 bg-white resize-none"
                    required
                  />
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  className="w-full h-11 bg-[#23b26d] hover:bg-[#1a9058] text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition shadow-sm active:scale-98 duration-100 cursor-pointer"
                >
                  <Plus className="h-4 w-4" /> Raise Support Ticket
                </button>
              </form>
            </div>
          )}

          {/* Active Tickets List Vault */}
          <div className="bg-white border border-[#f0f0f0] p-6 rounded-xl shadow-sm space-y-4">
            <div>
              <h3 className="text-sm font-bold text-[#002f34]">Your Support Tickets ({tickets.length})</h3>
              <p className="text-[11px] text-[#999] font-medium leading-none mt-0.5">Click any ticket to view details and auto-responses.</p>
            </div>

            {tickets.length === 0 ? (
              <div className="text-center py-6 border border-dashed border-[#e8e8e8] rounded-xl bg-[#fafafa]/50 text-xs font-semibold text-[#999]">
                No support tickets raised yet.
              </div>
            ) : (
              <div className="divide-y divide-[#f5f5f5] max-h-[220px] overflow-y-auto scrollbar-thin">
                {tickets.map(t => (
                  <button
                    key={t.id}
                    onClick={() => setSelectedTicket(t)}
                    className="w-full text-left py-3 flex items-start justify-between gap-3 hover:bg-[#fafafa] transition rounded-lg px-2 -mx-2 group"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-black text-[#23b26d] uppercase tracking-wider group-hover:underline">
                          {t.id}
                        </span>
                        <span className={`h-1.5 w-1.5 rounded-full ${
                          t.priority === 'Low' ? 'bg-emerald-400' : t.priority === 'Medium' ? 'bg-amber-400' : 'bg-rose-400'
                        }`} title={`${t.priority} Priority`} />
                      </div>
                      <h4 className="text-[13px] font-bold text-[#002f34] truncate mt-0.5">{t.subject}</h4>
                      <p className="text-[10px] text-[#999] font-medium leading-none mt-1">
                        {new Date(t.createdAt).toLocaleDateString()} • {t.messages.length} messages
                      </p>
                    </div>

                    <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-lg border ${
                      t.status === 'Resolved'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : 'bg-amber-50 border-amber-200 text-amber-700 animate-pulse'
                    }`}>
                      {t.status}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
