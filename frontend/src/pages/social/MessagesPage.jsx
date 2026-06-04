import React, { useMemo, useState, useEffect, useRef } from 'react';
import { Image as ImageIcon, Send, Search, Check, CheckCheck, MoreVertical, ChevronLeft, ShieldAlert, Plus, MessageSquareText, Trash2, Eraser, CreditCard, Download, Copy } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { useConfirm } from '../../contexts/ConfirmContext.jsx';
import { useClickOutside } from '../../hooks/useClickOutside.js';
import { useNavigate, useLocation } from 'react-router-dom';
import { apiClient } from '../../utils/apiClient.js';
import { formatPricePKR } from '../../utils/format.js';

function cx(...xs) {
  return xs.filter(Boolean).join(' ');
}

function formatTime(ts) {
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function MessagesPage() {
  const { messages } = useAppData();
  const { role, isAuthenticated } = useAuth();
  const { pushToast } = useToast();
  const { confirm } = useConfirm();
  const navigate = useNavigate();
  const location = useLocation();
  const queryChatId = new URLSearchParams(location.search).get('chatId');
  const queryMessage = new URLSearchParams(location.search).get('message');

  const conversations = messages.conversations;
  const [activeId, setActiveId] = useState(queryChatId || null);
  const [text, setText] = useState(queryMessage || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [showOptions, setShowOptions] = useState(false);
  const [viewingProfile, setViewingProfile] = useState(false);
  const [reportingUser, setReportingUser] = useState(null);
  const [reportReason, setReportReason] = useState('Spam or unwanted');
  const [reportDetails, setReportDetails] = useState('');
  const [imageAttachment, setImageAttachment] = useState(null);
  const [lightboxImage, setLightboxImage] = useState(null);
  const [activeMessageMenu, setActiveMessageMenu] = useState(null);
  
  const [showNewChat, setShowNewChat] = useState(false);
  const [newChatEmail, setNewChatEmail] = useState('');
  
  const chatRef = useRef(null);
  const optionsRef = useRef(null);
  
  useClickOutside(optionsRef, () => setShowOptions(false));

  const handleRespondOffer = async (offerId, responseStatus) => {
    try {
      const res = await apiClient.put(`/offers/${offerId}/status`, { status: responseStatus });
      if (res.success) {
        pushToast({
          type: 'success',
          title: `Offer ${responseStatus === 'accepted' ? 'Accepted' : 'Rejected'}`,
          message: `The offer status has been updated successfully.`
        });
        if (messages.refresh) {
          await messages.refresh();
        }
      }
    } catch (err) {
      pushToast({
        type: 'error',
        title: 'Action Failed',
        message: err.response?.data?.message || err.message || 'Could not update offer status.'
      });
    }
  };

  const visibleConversations = useMemo(() => {
    let list = conversations.filter(c => c.peer);
    if (!searchQuery.trim()) return list;
    return list.filter(c => c.peer?.name.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [conversations, searchQuery]);

  async function handleStartNewChat() {
    const trimmedEmail = newChatEmail.trim();
    if (!trimmedEmail) return;
    try {
      const res = await apiClient.post('/chat/start', { email: trimmedEmail });
      if (res.conversationId) {
        pushToast({ type: 'success', title: 'Chat Started', message: `Connected to ${res.peer.name}` });
        setShowNewChat(false);
        setNewChatEmail('');
        // Reload conversations to pull the new empty chat into the list
        const chatsRes = await apiClient.get('/chat/conversations');
        if (chatsRes.conversations) {
           // We can't directly call setConversations because we only have messages.conversations
           // Wait, AppDataContext sets `conversations` via socket events... but we can just force a reload by window.location.reload() or we can just let socket do it?
           // Actually, the new chat might not trigger a socket event until a message is sent!
           window.location.href = `/messages?chatId=${res.conversationId}`;
        }
      }
    } catch (err) {
      pushToast({ type: 'error', title: 'User not found', message: err.message || 'Could not find a user with that email.' });
    }
  }

  const active = useMemo(() => visibleConversations.find((c) => c.id === activeId), [visibleConversations, activeId]);

  // Reset profile view if active chat changes
  useEffect(() => {
    setViewingProfile(false);
  }, [activeId]);

  useEffect(() => {
    if (queryChatId && conversations.some(c => c.id === queryChatId)) {
      setActiveId(queryChatId);
    }
  }, [queryChatId, conversations]);

  // Mark as seen when active chat changes or new messages arrive
  useEffect(() => {
    if (activeId) {
      messages.markAsSeen(activeId);
    }
  }, [activeId, active?.messages?.length]);

  const isPeerOnline = useMemo(() => {
    if (!active?.peer?.id) return false;
    return messages.onlineUsers.includes(active.peer.id);
  }, [active?.peer?.id, messages.onlineUsers]);

  const getStatusIcon = (status) => {
    if (status === 'seen') return <CheckCheck className="h-[15px] w-[15px] text-sky-400" strokeWidth={3} />;
    if (status === 'delivered') return <CheckCheck className="h-[15px] w-[15px] text-slate-300" strokeWidth={3} />;
    return <Check className="h-[15px] w-[15px] text-slate-300" strokeWidth={3} />;
  };

  // Auto-scroll to bottom of chat when messages change
  const scrollToBottom = () => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
    const t = setTimeout(scrollToBottom, 80);
    return () => clearTimeout(t);
  }, [active?.messages, activeId]);

  // Trap overflow/scrolling exclusively to chat layout bounds, eliminate window scrolling
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'contain';
    document.documentElement.style.overscrollBehavior = 'contain';

    return () => {
      document.body.style.overflow = 'unset';
      document.documentElement.style.overflow = 'unset';
      document.body.style.overscrollBehavior = 'unset';
      document.documentElement.style.overscrollBehavior = 'unset';
    };
  }, []);

  // Dismiss active message dropdown menus on global document clicks
  useEffect(() => {
    const dismissMenu = () => setActiveMessageMenu(null);
    window.addEventListener('click', dismissMenu);
    return () => window.removeEventListener('click', dismissMenu);
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      pushToast({
        type: 'error',
        title: 'File Too Large',
        message: 'Please choose an image smaller than 10MB.'
      });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setImageAttachment(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleDownloadImage = async (imageUrl) => {
    try {
      const res = await fetch(imageUrl);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `relife_chat_${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    } catch (error) {
      window.open(imageUrl, '_blank');
    }
  };

  function send() {
    const t = text.trim();
    if (!t && !imageAttachment) return;
    if (!active?.id) return;
    messages.send({ 
      conversationId: active.id, 
      text: t, 
      image: imageAttachment || "", 
      receiverId: active.peer?.id 
    });
    setText('');
    setImageAttachment(null);
  }

  const navbarHeight = (role === 'ngo' && isAuthenticated) ? '114px' : '65px';

  // Enforce precise viewport bound to trap chat exactly inside layout bounds.
  return (
    <div className="flex flex-col w-full min-h-0 isolation-auto" style={{ height: `calc(100dvh - ${navbarHeight})`, overscrollBehavior: 'contain' }}>
      <div className="flex bg-white h-full w-full min-h-0">
        
        {/* Sidebar Contacts */}
        <aside className={cx("border-r border-[#e8e8e8] h-full min-h-[100px] overflow-hidden w-full lg:w-[360px] shrink-0", activeId ? "hidden lg:flex flex-col" : "flex flex-col")}>
          <div className="p-4 border-b border-[#e8e8e8] bg-[#fafafa] flex flex-col shrink-0">
            <div className="flex items-center justify-between mb-3 px-1">
               <div className="font-bold text-[16px] text-[#002f34]">Inbox</div>

            </div>
            <div className="relative">
              <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#bbb]" />
              <input 
                placeholder="Search conversations..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-white border border-[#e8e8e8] rounded-md text-[13px] outline-none focus:border-[#23b26d] transition shadow-sm"
              />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto" style={{ overscrollBehavior: 'contain' }}>
            {visibleConversations.map((c) => {
              const isCUserOnline = messages.onlineUsers.includes(c.peer?.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => { setActiveId(c.id); setViewingProfile(false); }}
                  className={cx(
                    'w-full p-4 text-left border-b border-[#f0f0f0] hover:bg-[#f0fdf7] transition',
                    active?.id === c.id ? 'bg-[#f0fdf7]' : 'bg-white',
                  )}
                >
                  <div className="flex items-center gap-3">
                    {c.product?.imageUrl ? (
                      <div className="flex items-center relative mr-1 shrink-0">
                        <div className="flex items-center justify-center w-[54px] h-[54px] rounded-full bg-white border-[1.5px] border-[#D1D5DB] z-10 shadow-sm shrink-0 relative">
                          <img src={c.peer?.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&facepad=2&w=256&h=256&q=80'} alt={c.peer?.name || 'User'} className="w-[44px] h-[44px] rounded-full object-cover" />
                          {isCUserOnline && <span className="absolute bottom-1 right-0 h-3 w-3 rounded-full bg-[#23b26d] border-2 border-white"></span>}
                        </div>
                        <div className="flex items-center justify-center w-[66px] h-[54px] rounded-2xl bg-white border-[1.5px] border-[#D1D5DB] -ml-[18px] pl-[12px] pr-[4px] z-[1] shadow-sm shrink-0">
                          <img src={c.product.imageUrl} alt="Product" className="w-full h-[44px] rounded-xl object-cover" />
                        </div>
                      </div>
                    ) : (
                      <div className="relative mr-3 shrink-0">
                        <img src={c.peer?.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&facepad=2&w=256&h=256&q=80'} alt={c.peer?.name || 'User'} className="h-[46px] w-[46px] rounded-full object-cover border border-[#e8e8e8] shadow-sm" />
                        {isCUserOnline && <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-[#23b26d] border-2 border-white"></span>}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between mb-0.5">
                        <div className={cx("text-[14px] truncate pr-2 leading-tight", c.unreadCount > 0 ? "font-bold text-[#002f34]" : "font-bold text-[#444]")}>
                          {c.peer?.name || 'Deleted User'}
                        </div>
                        <div className={cx("text-[10px] font-medium shrink-0", c.unreadCount > 0 ? "text-[#23b26d]" : "text-[#bbb]")}>
                          {formatTime(c.lastMessageAt)}
                        </div>
                      </div>
                      {c.product && (
                        <div className="text-[12px] text-[#999] font-medium truncate mb-0.5 leading-tight">
                          {c.product.title}
                        </div>
                      )}
                      <div className="flex items-center justify-between">
                        <div className={cx("text-[12px] truncate pr-2", c.unreadCount > 0 ? "font-bold text-[#002f34]" : "font-medium text-[#999]")}>
                          {c.messages[c.messages.length - 1]?.from === 'me' ? 'You: ' : ''}
                          {c.messages[c.messages.length - 1]?.text || (c.messages[c.messages.length - 1]?.image ? "📷 Photo" : "")}
                        </div>
                        {c.unreadCount > 0 ? (
                          <div className="h-5 w-5 rounded-full bg-[#23b26d] text-white text-[10px] font-bold flex items-center justify-center shrink-0 shadow-sm animate-pulse">
                            {c.unreadCount}
                          </div>
                        ) : (
                          c.messages[c.messages.length - 1]?.from === 'me' && (
                            <div className="shrink-0">
                              {c.messages[c.messages.length - 1]?.status === 'seen' ? (
                                <CheckCheck className="h-3 w-3 text-blue-500" strokeWidth={3} />
                              ) : (
                                <CheckCheck className="h-3 w-3 text-slate-300" strokeWidth={2} />
                              )}
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Dynamic Right Area (Profile details OR Chat stream) */}
        {!active ? (
          <section className="hidden lg:flex flex-1 flex-col h-full bg-[#f4f7f6] items-center justify-center min-h-0 text-center px-6">
             <div className="h-24 w-24 rounded-full bg-[#e8e8e8]/50 flex items-center justify-center mb-6">
                <Send className="h-10 w-10 text-[#bbb] -ml-1 border-[#e8e8e8]" />
             </div>
             <h2 className="text-2xl font-bold text-[#444] tracking-tight mb-2">Your messages</h2>
             <p className="text-[15px] font-medium text-[#999] max-w-sm">Select a conversation from the inbox or start a new chat to connect with peers and donors.</p>
          </section>
        ) : viewingProfile ? (
          <section className={cx("bg-[#fafafa] border-l border-[#e8e8e8] min-h-0 overflow-y-auto flex-1 h-full", activeId ? "flex flex-col w-full h-full" : "hidden lg:flex flex-col h-full")}>
             <div className="p-6 md:p-12 flex flex-col items-center">
                <button onClick={() => setViewingProfile(false)} className="self-start text-[#23b26d] hover:text-[#002f34] font-bold mb-8 flex items-center gap-2 transition">
                  <ChevronLeft className="h-5 w-5"/> Back to chat stream
                </button>
                
                <img src={active?.peer?.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&facepad=2&w=256&h=256&q=80'} alt="Profile" className="h-32 w-32 md:h-40 md:w-40 rounded-full mb-5 object-cover border-4 border-white shadow-md" />
                <h2 className="text-2xl md:text-3xl font-bold text-[#002f34] mb-1 tracking-tight">{active?.peer?.name || 'User'}</h2>
                <div className={cx("text-sm font-semibold mb-8 flex items-center gap-1.5", isPeerOnline ? "text-[#23b26d]" : "text-[#bbb]")}>
                  <span className={cx("h-2 w-2 rounded-full inline-block shadow-sm", isPeerOnline ? "bg-[#f0fdf7]0" : "bg-slate-300")} /> 
                  {isPeerOnline ? 'Currently Online' : 'Offline'}
                </div>
                
                <div className="w-full max-w-md bg-white rounded-xl shadow-sm border border-[#e8e8e8] p-6 space-y-4">
                  <div className="flex justify-between border-b border-[#f0f0f0] pb-4">
                    <span className="text-[#999] font-medium text-[15px]">Location</span>
                    <span className="text-[#002f34] font-bold text-[15px]">{active?.peer?.location || 'Pakistan'}</span>
                  </div>
                  <div className="flex justify-between border-b border-[#f0f0f0] pb-4">
                    <span className="text-[#999] font-medium text-[15px]">Member Since</span>
                    <span className="text-[#002f34] font-bold text-[15px]">{active?.peer?.memberSince ? new Date(active.peer.memberSince).getFullYear() : '2023'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#999] font-medium text-[15px]">Total Ads</span>
                    <span className="text-[#002f34] font-bold text-[15px]">{active?.peer?.adCount || 0} Published Listings</span>
                  </div>
                </div>
                
                <div className="mt-8 flex items-center gap-3 w-full max-w-md">
                   <button onClick={() => setViewingProfile(false)} className="flex-1 py-3 border border-emerald-600 bg-[#23b26d] text-white font-bold text-[15px] rounded-xl shadow-sm hover:bg-[#1a9058] transition">Message</button>
                   <button onClick={() => setReportingUser(active?.peer)} className="flex-1 py-3 bg-white text-rose-600 border border-[#e8e8e8] font-bold text-[15px] rounded-xl shadow-sm hover:bg-rose-50 transition">Report User</button>
                </div>
             </div>
          </section>
        ) : (
          <section className={cx("bg-[#f4f7f6] min-h-0 overflow-hidden flex-1", activeId ? "flex flex-col w-full h-full" : "hidden lg:flex flex-col h-full")}>
            {/* Header */}
            <div className="p-4 border-b border-[#e8e8e8] bg-white flex items-center justify-between shadow-[0_2px_10px_rgba(0,0,0,0.02)] z-10 shrink-0">
               <div className="flex items-center gap-1 sm:gap-3">
                 <button onClick={() => { setActiveId(null); navigate('/messages'); }} className="p-2 rounded-full hover:bg-[#fafafa] text-[#6e6e6e] transition -ml-2 shrink-0 border border-transparent flex items-center justify-center mr-1">
                   <ChevronLeft className="h-6 w-6" />
                 </button>
                 <button onClick={() => setViewingProfile(true)} className="flex items-center gap-3 hover:bg-[#fafafa] px-2 py-1 -ml-1 rounded-lg transition text-left focus:outline-none">
                   <img src={active?.peer?.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&facepad=2&w=256&h=256&q=80'} alt={active?.peer?.name || 'User'} className="h-[42px] w-[42px] rounded-full object-cover border border-[#e8e8e8] shadow-sm" />
                   <div className="min-w-0 hidden sm:block">
                     <div className="font-bold text-[15px] text-[#002f34] truncate mb-0.5">{active?.peer?.name || '—'}</div>
                     <div className={cx("text-[11px] font-bold flex items-center gap-1", isPeerOnline ? "text-[#23b26d]" : "text-[#bbb]")}>
                        <span className={cx("h-1.5 w-1.5 rounded-full inline-block", isPeerOnline ? "bg-[#f0fdf7]0" : "bg-slate-300")} /> 
                        {isPeerOnline ? 'Online' : 'Offline'}
                     </div>
                   </div>
                 </button>
               </div>
               <div className="flex items-center gap-2 relative">                   <button 
                    onClick={() => setShowOptions(!showOptions)}
                    className="h-10 w-10 rounded-full border border-[#e8e8e8] bg-white hover:bg-[#fafafa] flex items-center justify-center transition shadow-sm text-[#6e6e6e] focus:outline-none"
                  >
                    <MoreVertical className="h-[20px] w-[20px]" />
                  </button>
                  
                  {showOptions && (
                    <div ref={optionsRef} className="absolute right-0 top-12 w-48 bg-white border border-[#e8e8e8] rounded-lg shadow-[0_4px_16px_rgba(0,0,0,0.12)] py-1.5 z-[100] overflow-hidden animate-slideUp">
                      <button onClick={() => { setShowOptions(false); setViewingProfile(true); }} className="w-full text-left px-4 py-2.5 text-[13px] font-bold text-[#444] hover:bg-[#f0fdf7] hover:text-[#23b26d] transition">View Profile</button>
                      <button onClick={() => { setShowOptions(false); setReportingUser(active?.peer); }} className="w-full text-left px-4 py-2.5 text-[13px] font-bold text-[#444] hover:bg-[#f0fdf7] hover:text-[#23b26d] transition">Report User</button>
                      <button 
                        onClick={async () => { 
                          setShowOptions(false); 
                          const isConfirmed = await confirm({
                            title: 'Clear Chat',
                            message: 'Are you sure you want to clear all messages in this chat? This cannot be undone.'
                          });
                          if (isConfirmed) messages.clearChat(active.id); 
                        }} 
                        className="w-full text-left px-4 py-2.5 text-[13px] font-bold text-[#444] hover:bg-[#f0fdf7] hover:text-[#23b26d] transition"
                      >
                        Clear Chat
                      </button>
                      <button 
                        onClick={async () => { 
                          setShowOptions(false); 
                          const isConfirmed = await confirm({
                            title: 'Delete Chat',
                            message: 'Are you sure you want to delete this entire conversation? This cannot be undone.'
                          });
                          if (isConfirmed) { 
                            messages.deleteConversation(active.id); 
                            setActiveId(null); 
                          } 
                        }} 
                        className="w-full text-left px-4 py-2.5 text-[13px] font-bold text-rose-600 hover:bg-rose-50 border-t border-[#f0f0f0] transition"
                      >
                        Delete Chat
                      </button>
                    </div>
                  )}
               </div>
            </div>

             {/* Product Banner */}
             {active?.product && (
               <div className="bg-white border-b border-[#e8e8e8] p-3 flex items-center justify-between shadow-sm z-10 shrink-0">
                 <div className="flex items-center gap-3 w-full">
                   <div className="h-12 w-14 shrink-0 rounded-lg overflow-hidden border border-[#e8e8e8] bg-[#f5f5f5]">
                     <img src={active.product.imageUrl} alt={active.product.title} className="h-full w-full object-cover" />
                   </div>
                   <div className="flex-1 min-w-0">
                     <div className="text-[14px] font-bold text-[#002f34] truncate">{active.product.title}</div>
                     <div className="text-[12px] font-bold text-[#23b26d] flex items-center gap-2 mt-0.5">
                       {active.product.price > 0 ? formatPricePKR(active.product.price) : 'Donate / Free'}
                       {active.product.condition && (
                         <>
                           <span className="h-1 w-1 rounded-full bg-[#d0ede0]"></span>
                           <span className="text-[#999] font-medium">{active.product.condition}</span>
                         </>
                       )}
                     </div>
                   </div>
                 </div>
               </div>
             )}

            {/* Messages Wrapper */}
            <div ref={chatRef} className="flex-1 overflow-y-auto min-h-0 p-4 sm:p-6 space-y-4" style={{ overscrollBehavior: 'contain' }}>
               {/* Date Separator Stub */}
               <div className="flex items-center justify-center mb-6">
                  <span className="bg-[#e8e8e8]/50 text-[#999] text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-sm">Today</span>
               </div>

            {(active?.messages || []).map((m) => {
              const isOffer = !!m.offer;
              
              return (
                <div key={m.id} className={cx('flex', m.from === 'me' ? 'justify-end' : 'justify-start')}>
                  {m.from !== 'me' && <img src={active?.peer?.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&facepad=2&w=256&h=256&q=80'} alt="User" className="h-7 w-7 rounded-full shrink-0 mr-2 self-end mb-1 border border-[#e8e8e8]" />}
                  
                  {isOffer ? (
                    <div className="max-w-[85%] sm:max-w-[70%] bg-white border border-[#e8e8e8] rounded-lg overflow-hidden shadow-md p-4 flex flex-col gap-3.5 text-left mb-2 animate-fadeIn">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-[#d0ede0] flex items-center justify-center shrink-0">
                          <CreditCard className="h-5 w-5 text-[#23b26d]" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-[12px] font-black uppercase text-[#23b26d] tracking-wider">Offer for Listing</div>
                          <div className="text-[14px] font-bold text-[#002f34] truncate">
                            {m.text}
                          </div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 bg-[#fafafa] p-3 rounded-md border border-[#f0f0f0]">
                        <div>
                          <div className="text-[11px] font-bold text-[#999]">Original Price</div>
                          <div className="text-[14px] font-black text-[#bbb] line-through">
                            {formatPricePKR(m.offer.originalPrice)}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] font-bold text-[#999]">Offered Amount</div>
                          <div className="text-[15px] font-black text-[#23b26d]">
                            {formatPricePKR(m.offer.price)}
                          </div>
                        </div>
                      </div>

                      {m.offer.note && (
                        <div className="text-xs text-[#6e6e6e] bg-[#fafafa]/50 p-2.5 rounded-xl border border-dashed border-[#f0f0f0] italic">
                          "${m.offer.note}"
                        </div>
                      )}

                      <div className="flex items-center justify-between border-t border-[#f0f0f0] pt-3 mt-1">
                        <div className="text-[11px] font-bold text-[#bbb] flex items-center gap-1">
                          {formatTime(m.at)}
                          {m.from === 'me' && getStatusIcon(m.status)}
                        </div>
                        
                        <div>
                          {m.offer.status === 'pending' ? (
                            m.from === 'me' ? (
                              <span className="bg-amber-50 text-amber-700 text-[11px] font-bold px-3 py-1 rounded-full border border-amber-200">
                                Pending response
                              </span>
                            ) : (
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleRespondOffer(m.offer.id, 'accepted')}
                                  className="h-8 px-3 rounded-xl bg-[#23b26d] text-white font-bold text-[12px] hover:bg-[#1a9058] shadow-sm transition"
                                >
                                  Accept
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRespondOffer(m.offer.id, 'rejected')}
                                  className="h-8 px-3 rounded-xl bg-rose-50 text-rose-600 border border-rose-200 font-bold text-[12px] hover:bg-rose-100 transition"
                                >
                                  Reject
                                </button>
                              </div>
                            )
                          ) : (
                            <span className={`text-[11px] font-bold px-3 py-1 rounded-full border ${
                              m.offer.status === 'accepted' 
                                ? "bg-[#f0fdf7] text-[#23b26d] border-[#d0ede0]" 
                                : "bg-rose-50 text-rose-700 border-rose-200"
                            }`}>
                              Offer {m.offer.status}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : m.isDeleted ? (
                    <div
                      className={cx(
                        'max-w-[75%] rounded-[20px] shadow-sm relative overflow-hidden font-medium border border-slate-200 bg-slate-50 text-slate-400 italic px-4 py-2.5 text-[13px] flex items-center gap-2',
                        m.from === 'me' ? 'rounded-br-sm' : 'rounded-bl-sm',
                      )}
                    >
                      <ShieldAlert className="h-4 w-4 text-slate-400 shrink-0" />
                      <span>This message was deleted</span>
                    </div>
                  ) : (
                    <div className={cx('flex items-center gap-2 group/msg relative max-w-[85%] sm:max-w-[75%]', m.from === 'me' ? 'flex-row-reverse' : 'flex-row')}>
                      <div
                        className={cx(
                          'rounded-[20px] shadow-sm relative overflow-hidden font-medium',
                          m.from === 'me'
                            ? 'bg-[#23b26d] text-white rounded-br-sm'
                            : 'bg-white border border-[#f0f0f0]/50 text-[#002f34] rounded-bl-sm',
                        )}
                      >
                        {m.image && (
                          <div 
                            className="relative cursor-zoom-in max-w-[320px] max-h-[240px] overflow-hidden bg-[#f5f5f5] flex items-center justify-center border-b border-[#f0f0f0]/50"
                            onClick={() => setLightboxImage(m.image)}
                          >
                            <img 
                              src={m.image} 
                              alt="Chat attachment" 
                              className="w-full h-full object-cover max-h-[240px] hover:scale-[1.03] transition duration-200"
                            />
                          </div>
                        )}
                        
                        {(m.text || !m.image) && (
                          <div className="px-4 py-2.5 text-[14px] leading-snug break-words whitespace-pre-wrap">
                            {m.text}
                          </div>
                        )}

                        <div className={cx('px-4 pb-2 text-[10px] flex items-center gap-1', m.from === 'me' ? 'justify-end text-emerald-100' : 'justify-start text-[#bbb]', (!m.text && m.image) ? 'pt-1.5' : '')}>
                          {formatTime(m.at)}
                          {m.from === 'me' && getStatusIcon(m.status)}
                        </div>
                      </div>

                      <div className="opacity-0 group-hover/msg:opacity-100 transition-opacity duration-150 relative shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveMessageMenu(activeMessageMenu === m.id ? null : m.id);
                          }}
                          className="h-7 w-7 rounded-full hover:bg-slate-200/60 flex items-center justify-center text-slate-400 hover:text-slate-600 transition"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </button>

                        {activeMessageMenu === m.id && (
                          <div 
                            onClick={(e) => e.stopPropagation()}
                            className={cx(
                              'absolute bottom-8 w-44 bg-white border border-[#e8e8e8] rounded-lg shadow-[0_4px_16px_rgba(0,0,0,0.12)] py-1.5 z-[50] overflow-hidden animate-slideUp',
                              m.from === 'me' ? 'right-0' : 'left-0'
                            )}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(m.text || '');
                                pushToast({ type: 'success', title: 'Copied', message: 'Message copied to clipboard.' });
                                setActiveMessageMenu(null);
                              }}
                              className="w-full text-left px-4 py-2 text-[12px] font-bold text-[#444] hover:bg-[#f0fdf7] hover:text-[#23b26d] transition flex items-center gap-2"
                            >
                              <Copy className="h-3.5 w-3.5" />
                              Copy Message
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                messages.deleteMessage(active.id, m.id, 'me');
                                setActiveMessageMenu(null);
                              }}
                              className="w-full text-left px-4 py-2 text-[12px] font-bold text-[#444] hover:bg-[#f0fdf7] hover:text-[#23b26d] transition flex items-center gap-2 border-t border-[#f0f0f0]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete for me
                            </button>
                            {m.from === 'me' && (
                              <button
                                type="button"
                                onClick={async () => {
                                  setActiveMessageMenu(null);
                                  const isConfirmed = await confirm({
                                    title: 'Delete for Everyone',
                                    message: 'Are you sure you want to delete this message for everyone?'
                                  });
                                  if (isConfirmed) {
                                    messages.deleteMessage(active.id, m.id, 'everyone');
                                  }
                                }}
                                className="w-full text-left px-4 py-2 text-[12px] font-bold text-rose-600 hover:bg-rose-50 border-t border-[#f0f0f0] transition flex items-center gap-2"
                              >
                                <Trash2 className="h-3.5 w-3.5 text-rose-600" />
                                Delete for everyone
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Input Area */}
          <div className="p-4 border-t border-[#e8e8e8] bg-white shrink-0">
             {imageAttachment && (
               <div className="mb-3 p-2 bg-[#f0fdf7] rounded-md border border-[#e8e8e8] flex items-center gap-3 animate-fadeIn">
                 <div className="relative h-14 w-14 rounded-xl overflow-hidden border border-[#d0ede0] shadow-sm bg-white shrink-0 group">
                   <img src={imageAttachment} alt="Attachment preview" className="h-full w-full object-cover" />
                   <button 
                     type="button" 
                     onClick={() => setImageAttachment(null)}
                     className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-150 text-white"
                   >
                     <Trash2 className="h-4.5 w-4.5" />
                   </button>
                 </div>
                 <div className="flex-1 min-w-0">
                   <div className="text-[12px] font-bold text-[#002f34]">Image attached</div>
                   <div className="text-[10px] font-bold text-[#bbb]">Ready to send with your message</div>
                 </div>
                 <button 
                   type="button" 
                   onClick={() => setImageAttachment(null)}
                   className="h-8 w-8 rounded-full hover:bg-[#e8e8e8]/60 flex items-center justify-center text-[#999] transition shrink-0"
                 >
                   <Plus className="h-4.5 w-4.5 rotate-45 text-[#6e6e6e]" strokeWidth={2.5} />
                 </button>
               </div>
             )}

             <div className="flex items-center gap-2 sm:gap-3">
               <input 
                 type="file" 
                 accept="image/*" 
                 onChange={handleImageChange} 
                 className="hidden" 
                 id="chat-image-upload" 
               />
               <button
                 type="button"
                 onClick={() => document.getElementById('chat-image-upload').click()}
                 className="h-[46px] w-[46px] rounded-full border border-[#e8e8e8] bg-[#fafafa] hover:bg-[#f5f5f5] flex items-center justify-center transition shrink-0 text-[#999] hover:text-[#23b26d] shadow-sm"
               >
                 <ImageIcon className="h-5 w-5" />
               </button>

               <input
                 value={text}
                 onChange={(e) => setText(e.target.value)}
                 onKeyDown={(e) => e.key === 'Enter' && send()}
                 placeholder="Type your message here..."
                 className="flex-1 h-[46px] rounded-full border border-[#e8e8e8] bg-[#fafafa] px-5 text-[14px] focus:outline-none focus:border-[#23b26d] focus:bg-white transition"
               />

               <button
                 type="button"
                 onClick={send}
                 disabled={!text.trim() && !imageAttachment}
                 className={cx(
                   "h-[46px] px-5 sm:px-6 rounded-full font-bold flex items-center gap-2 transition shadow-sm shrink-0 outline-none",
                   (text.trim() || imageAttachment) ? "bg-[#23b26d] hover:bg-[#1a9058] text-white" : "bg-[#e8e8e8] text-[#bbb] cursor-not-allowed"
                 )}
               >
                 <Send className="h-[18px] w-[18px] sm:-ml-1" strokeWidth={2.5} />
                 <span className="hidden sm:inline">Send</span>
               </button>
             </div>
          </div>
        </section>
        )}

      </div>

      {/* Logic Modals */}
      {reportingUser && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/60  p-4 animate-fadeIn">
           <div className="bg-white rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.14)] w-full max-w-sm overflow-hidden animate-slideUp">
              <div className="p-5 border-b border-[#f0f0f0] flex items-center justify-between bg-[#fafafa]">
                 <h3 className="font-bold text-[#002f34] text-[16px]">Report {reportingUser?.name}</h3>
              </div>               <div className="p-5 space-y-3">
                 <label className="flex items-center gap-3 p-3 border border-[#e8e8e8] rounded-lg cursor-pointer hover:bg-[#fafafa] transition">
                   <input type="radio" name="report_reason" checked={reportReason === 'Spam or unwanted'} onChange={() => setReportReason('Spam or unwanted')} className="text-[#23b26d] focus:ring-emerald-500 h-4 w-4" />
                   <span className="text-[14px] font-medium text-[#444]">Spam or unwanted</span>
                 </label>
                 <label className="flex items-center gap-3 p-3 border border-[#e8e8e8] rounded-lg cursor-pointer hover:bg-[#fafafa] transition">
                   <input type="radio" name="report_reason" checked={reportReason === 'Inappropriate behavior'} onChange={() => setReportReason('Inappropriate behavior')} className="text-[#23b26d] focus:ring-emerald-500 h-4 w-4" />
                   <span className="text-[14px] font-medium text-[#444]">Inappropriate behavior</span>
                 </label>
                 <label className="flex items-center gap-3 p-3 border border-[#e8e8e8] rounded-lg cursor-pointer hover:bg-[#fafafa] transition">
                   <input type="radio" name="report_reason" checked={reportReason === 'Scam or fraud'} onChange={() => setReportReason('Scam or fraud')} className="text-[#23b26d] focus:ring-emerald-500 h-4 w-4" />
                   <span className="text-[14px] font-medium text-[#444]">Scam or fraud</span>
                 </label>
                 <textarea value={reportDetails} onChange={(e) => setReportDetails(e.target.value)} placeholder="Additional details (optional)" className="w-full mt-2 p-3 border border-[#e8e8e8] rounded-lg text-[13px] outline-none focus:border-[#23b26d] max-h-24 min-h-[80px]" />
              </div>
              <div className="p-4 bg-[#fafafa] flex gap-3">
                 <button onClick={() => setReportingUser(null)} className="flex-1 py-2.5 bg-white border border-[#e8e8e8] text-[#444] font-bold rounded-lg shadow-sm hover:bg-[#fafafa] transition">Cancel</button>
                 <button onClick={async () => { 
                    try {
                      await apiClient.post('/profile/report', { reportedUserId: reportingUser.id, reason: reportReason, details: reportDetails });
                      setReportingUser(null); 
                      setReportDetails('');
                      pushToast({type: 'success', title: 'Report Submitted', message: 'We will review this account.'}); 
                    } catch (err) {
                      pushToast({type: 'error', title: 'Error', message: err.message});
                    }
                 }} className="flex-1 py-2.5 border border-emerald-600 bg-[#23b26d] text-white font-bold rounded-lg shadow-sm hover:bg-[#1a9058] transition">Submit Report</button>
              </div>
           </div>
        </div>
      )}

      {showNewChat && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/60  p-4 animate-fadeIn">
           <div className="bg-white rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.14)] w-full max-w-sm overflow-hidden animate-slideUp">
              <div className="p-5 border-b border-[#f0f0f0] bg-[#fafafa]">
                 <h3 className="font-bold text-[#002f34] text-[16px]">New Chat</h3>
              </div>
              <div className="p-5 space-y-4">
                 <p className="text-[14px] text-[#999] font-medium">Enter the email address of the user you want to chat with.</p>
                 <input 
                   type="email"
                   value={newChatEmail}
                   onChange={e => setNewChatEmail(e.target.value)}
                   onKeyDown={e => e.key === 'Enter' && handleStartNewChat()}
                   placeholder="user@example.com"
                   className="w-full px-4 py-2 border border-[#e8e8e8] rounded-lg text-sm outline-none focus:border-[#23b26d]"
                 />
              </div>
              <div className="p-4 bg-[#fafafa] flex gap-3">
                 <button onClick={() => setShowNewChat(false)} className="flex-1 py-2.5 bg-white border border-[#e8e8e8] text-[#444] font-bold rounded-lg shadow-sm hover:bg-[#fafafa] transition">Cancel</button>
                 <button onClick={handleStartNewChat} className="flex-1 py-2.5 border border-emerald-600 bg-[#23b26d] text-white font-bold rounded-lg shadow-sm hover:bg-[#1a9058] transition">Start Chat</button>
              </div>
           </div>
        </div>
      )}

      {lightboxImage && (
        <div 
          className="fixed inset-0 z-[300] bg-black/90  flex flex-col items-center justify-center p-4 animate-fadeIn"
          onClick={() => setLightboxImage(null)}
        >
          <div className="absolute top-6 right-6 flex items-center gap-4" onClick={(e) => e.stopPropagation()}>
            <button 
              type="button"
              onClick={() => handleDownloadImage(lightboxImage)}
              className="text-white/70 hover:text-white transition p-2.5 bg-white/10 rounded-full hover:bg-white flex items-center justify-center focus:outline-none animate-fadeIn"
              title="Save Image"
            >
              <Download className="h-6 w-6 text-white" />
            </button>
            <button 
              type="button" 
              onClick={() => setLightboxImage(null)}
              className="text-white/70 hover:text-white transition p-2.5 bg-white/10 rounded-full hover:bg-white focus:outline-none"
              title="Close"
            >
              <Plus className="h-6 w-6 rotate-45 text-white" strokeWidth={2.5} />
            </button>
          </div>
          <img 
            src={lightboxImage} 
            alt="Fullscreen preview" 
            className="max-h-[85vh] max-w-[95vw] object-contain rounded-lg shadow-[0_4px_20px_rgba(0,0,0,0.14)] animate-zoomIn"
            onClick={(e) => e.stopPropagation()} 
          />
        </div>
      )}

    </div>
  );
}
