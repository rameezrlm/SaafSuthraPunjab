import React, { createContext, useContext, useMemo, useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { io } from 'socket.io-client';
import { mockCatalogService } from '../services/mock/catalogService.js';
import { mockSocialService } from '../services/mock/socialService.js';
import { mockSmartBinsService } from '../services/mock/smartBinsService.js';
import { useAuth } from './AuthContext.jsx';
import { useToast } from './ToastContext.jsx';
import { apiClient } from '../utils/apiClient.js';
import { catalogService } from '../services/catalogService.js';

const AppDataContext = createContext(null);

export function AppDataProvider({ children }) {
  const { user: authUser } = useAuth();
  const { pushToast } = useToast();
  const [socket, setSocket] = useState(null);
  const [favorites, setFavorites] = useState([]); 
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [conversations, setConversations] = useState([]);
  const [myAds, setMyAds] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [onlineCounts, setOnlineCounts] = useState({ users: 0, ngos: 0 });

  useEffect(() => {
    catalogService.fetchCategories().catch(err => console.error("Dynamic categories fetch failed", err));
  }, []);

  // Audio for notifications
  const audioRef = useRef(new Audio('https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3'));

  const fetchNotifications = () => {
    apiClient.get('/notifications').then(res => {
      if (res.notifications) setNotifications(res.notifications);
    }).catch(err => console.error("Failed to load notifications", err));

    apiClient.get('/notifications/unread-count').then(res => {
      if (typeof res.unread === 'number') setUnreadCount(res.unread);
    }).catch(err => console.error("Failed to load unread count", err));
  };

  const fetchConversations = () => {
    return apiClient.get('/chat/conversations').then(res => {
      if (res.conversations) {
        setConversations(res.conversations);
        if (socket) res.conversations.forEach(c => socket.emit("joinChat", c.id));
      }
    }).catch(err => console.error("Failed to load chats", err));
  };

  const fetchWishlist = () => {
    apiClient.get('/wishlist/wishlist').then(res => {
      if (res.success && res.data) {
        const fullProducts = res.data
          .map(item => item.items?.product)
          .filter(Boolean)
          .map(p => typeof p === 'object' ? catalogService.formatProduct(p) : p);
        setFavorites(fullProducts);
      }
    }).catch(err => console.error("Failed to load wishlist", err));
  };

  useEffect(() => {
    if (!authUser) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      setConversations([]);
      setMyAds([]);
      setFavorites([]);
      setNotifications([]);
      setUnreadCount(0);
      setOnlineUsers([]);
      setOnlineCounts({ users: 0, ngos: 0 });
      return;
    }

    // Load initial data
    apiClient.get('/product/products/me').then(res => {
      if (res.products) {
        setMyAds(res.products.map(p => ({
          id: p._id,
          title: p.title,
          price: p.price,
          currency: 'Rs.',
          mode: p.listingType,
          status: p.status === 'available' ? 'active' : p.status,
          postedAt: p.createdAt,
          images: (p.images || []).map(img => img.url || img),
          views: p.views || 0
        })));
      }
    }).catch(err => console.error("Failed to load my ads", err));

    fetchWishlist();
    fetchNotifications();

    const token = localStorage.getItem('relife.token');
    const backendBase = import.meta.env.VITE_RELIFE_API_BASE_URL || 'http://localhost:3000';
    
    const newSocket = io(backendBase, {
      auth: { token },
      withCredentials: true
    });
    
    setSocket(newSocket);

    // Initial conversations fetch
    apiClient.get('/chat/conversations').then(res => {
      if (res.conversations) {
        setConversations(res.conversations);
        res.conversations.forEach(c => newSocket.emit("joinChat", c.id));
      }
    }).catch(err => console.error("Failed to load chats", err));

    newSocket.on("updateOnlineUsers", (users) => setOnlineUsers(users));
    newSocket.on("updateOnlineCounts", (counts) => setOnlineCounts(counts));

    newSocket.on("notification", (notif) => {
      audioRef.current.play().catch(() => {});
      pushToast({
        type: 'info',
        title: notif.title || "System Alert",
        message: notif.message,
      });
      fetchNotifications();
    });

    newSocket.on("newMessage", (msg) => {
      const isFromMe = msg.sender._id === authUser.id || msg.sender === authUser.id;
      
      if (!isFromMe) {
        audioRef.current.play().catch(() => {});
        pushToast({
          type: 'info',
          title: msg.sender.name || "New Message",
          message: msg.text || (msg.image ? "📷 Photo" : "New message"),
          image: msg.sender.avatar?.url || msg.sender.avatar
        });
      }

      setConversations(prev => {
        const exists = prev.some(c => c.id === msg.conversationId);
        if (!exists) {
          // New conversation, fetch everything
          setTimeout(() => fetchConversations(), 500);
          return prev;
        }

        return prev.map(c => {
          if (c.id === msg.conversationId) {
            // Avoid duplicate messages
            if (c.messages.some(m => m.id === msg._id)) return c;
            
            let existingMsgs = c.messages;
            if (isFromMe) {
              // Remove the matching temporary message created during optimistic update
              const tempIdx = existingMsgs.findIndex(m => String(m.id).startsWith('temp_'));
              if (tempIdx !== -1) {
                existingMsgs = [...existingMsgs];
                existingMsgs.splice(tempIdx, 1);
              }
            }

            return {
              ...c,
              lastMessageAt: msg.createdAt,
              messages: [...existingMsgs, {
                id: msg._id,
                text: msg.text,
                image: msg.image || "",
                from: isFromMe ? "me" : "them",
                status: msg.status || "sent",
                at: msg.createdAt,
                offer: msg.offer
              }]
            };
          }
          return c;
        });
      });
    });

    newSocket.on("chatNotification", (data) => {
       // Secondary refresh to ensure UI is in sync
       fetchConversations();
    });

    newSocket.on("messagesSeen", ({ conversationId, viewerId }) => {
      setConversations(prev => prev.map(c => {
        if (c.id === conversationId) {
          const isMeViewing = viewerId === authUser.id;
          return {
            ...c,
            messages: c.messages.map(m => {
               if (isMeViewing && m.from === "them") return { ...m, status: "seen" };
               if (!isMeViewing && m.from === "me") return { ...m, status: "seen" };
               return m;
            })
          };
        }
        return c;
      }));
    });

    newSocket.on("messageDeleted", ({ messageId, conversationId, deleteType }) => {
      setConversations(prev => prev.map(c => {
        if (c.id !== conversationId) return c;

        let updatedMsgs;
        if (deleteType === 'everyone') {
          updatedMsgs = c.messages.map(m => {
            if (m.id !== messageId) return m;
            return { ...m, text: "This message was deleted", image: "", isDeleted: true, offer: null };
          });
        } else {
          updatedMsgs = c.messages.filter(m => m.id !== messageId);
        }

        return { ...c, messages: updatedMsgs };
      }));
    });

    newSocket.on("forceLogout", () => {
      localStorage.removeItem('relife.token');
      localStorage.removeItem('relife.user');
      window.location.href = '/login?session=deleted';
    });

    return () => newSocket.disconnect();
  }, [authUser]);

  const value = useMemo(
    () => ({
      catalog: {
        getHome: catalogService.getHome,
        getCachedHome: catalogService.getCachedHome,
        search: catalogService.search,
        getProductById: catalogService.getProductById,
        getCategories: catalogService.getCategories,
        getBanners: catalogService.getBanners,
      },
      donations: {
        list: catalogService.getDonations,
        getById: catalogService.getDonationById,
      },
      smartBins: {
        list: mockSmartBinsService.list,
        getById: mockSmartBinsService.getById,
      },
      favorites: {
        has: (id) => favorites.some(p => (p.id || p) === id),
        items: favorites,
        ids: favorites.map(p => p.id || p),
        toggle: async (id) => {
          try {
            const res = await apiClient.patch(`/wishlist/wishlist/${id}`, {});
            if (res.success) {
               fetchWishlist();
               pushToast({ 
                 type: 'success', 
                 title: res.isWishlisted ? 'Added to Wishlist' : 'Removed from Wishlist',
                 message: res.message 
               });
            }
          } catch (err) {
            console.error("Failed to toggle wishlist", err);
          }
        },
        remove: async (id) => {
          try {
            const res = await apiClient.patch(`/wishlist/wishlist/${id}`, {});
            if (res.success) fetchWishlist();
          } catch (err) {
            console.error("Failed to remove from wishlist", err);
          }
        },
        clear: async () => {
          try {
            const res = await apiClient.delete('/wishlist/wishlist');
            if (res.success) {
              setFavorites([]);
              pushToast({ type: 'success', title: 'Wishlist Cleared', message: res.message });
            }
          } catch (err) {
            console.error("Failed to clear wishlist", err);
          }
        },
      },
      notifications: {
        items: notifications,
        unreadCount,
        markAllRead: async () => {
          try {
            await apiClient.patch('/notifications/read-all', {});
            fetchNotifications();
          } catch (err) {
            console.error("Failed to mark all read", err);
          }
        },
        markAsRead: async (id) => {
          try {
            await apiClient.patch(`/notifications/${id}/read`, {});
            fetchNotifications();
          } catch (err) {
            console.error("Failed to mark read", err);
          }
        },
        deleteOne: async (id) => {
          try {
            await apiClient.delete(`/notifications/${id}`);
            fetchNotifications();
          } catch (err) {
            console.error("Failed to delete notification", err);
          }
        },
        clearAll: async () => {
          try {
            await apiClient.delete('/notifications');
            fetchNotifications();
          } catch (err) {
            console.error("Failed to clear notifications", err);
          }
        }
      },
      messages: {
        conversations: conversations.map(c => {
          const unread = c.messages.filter(m => m.from === 'them' && m.status !== 'seen').length;
          return { ...c, unreadCount: unread };
        }),
        onlineUsers,
        onlineCounts,
        refresh: fetchConversations,
        send: ({ conversationId, text, image, receiverId }) => {
          if (socket) {
            // OPTIMISTIC UPDATE
            const tempId = `temp_${Date.now()}_${Math.random()}`;
            setConversations(prev => prev.map(c => {
              if (c.id !== conversationId) return c;
              const newMsg = {
                id: tempId,
                text: text || '',
                image: image || '',
                from: 'me',
                status: 'sending',
                at: new Date().toISOString(),
              };
              return {
                ...c,
                lastMessageAt: newMsg.at,
                messages: [...c.messages, newMsg],
              };
            }).sort((a, b) => new Date(b.lastMessageAt) - new Date(a.lastMessageAt)));

            socket.emit("sendMessage", { conversationId, text, image, receiverId });
          }
        },
        markAsSeen: (conversationId) => {
          if (socket && authUser) {
            socket.emit("markAsSeen", { conversationId, userId: authUser.id });
          }
        },
        clearChat: async (conversationId) => {
          try {
            const res = await apiClient.delete(`/chat/clear/${conversationId}`);
            if (res.success) {
              setConversations(prev => prev.map(c => c.id === conversationId ? { ...c, messages: [] } : c));
              pushToast({ type: 'success', title: 'Chat Cleared', message: 'All messages have been removed.' });
            }
          } catch (err) {
            console.error("Failed to clear chat", err);
          }
        },
        deleteConversation: async (conversationId) => {
          try {
            const res = await apiClient.delete(`/chat/delete/${conversationId}`);
            if (res.success) {
              setConversations(prev => prev.filter(c => c.id !== conversationId));
              pushToast({ type: 'success', title: 'Conversation Deleted', message: 'The chat has been removed.' });
            }
          } catch (err) {
            console.error("Failed to delete conversation", err);
          }
        },
        deleteMessage: async (conversationId, messageId, deleteType) => {
          try {
            const res = await apiClient.delete(`/chat/message/${messageId}/${deleteType}`);
            if (res.success) {
              setConversations(prev => prev.map(c => {
                if (c.id !== conversationId) return c;

                let updatedMsgs;
                if (deleteType === 'everyone') {
                  updatedMsgs = c.messages.map(m => {
                    if (m.id !== messageId) return m;
                    return { ...m, text: "This message was deleted", image: "", isDeleted: true, offer: null };
                  });
                } else {
                  updatedMsgs = c.messages.filter(m => m.id !== messageId);
                }

                return { ...c, messages: updatedMsgs };
              }));
              pushToast({ type: 'success', title: 'Message Deleted', message: deleteType === 'everyone' ? 'Message deleted for everyone.' : 'Message deleted for you.' });
            }
          } catch (err) {
            pushToast({ type: 'error', title: 'Error', message: err.message || 'Failed to delete message.' });
          }
        },
        startChat: async (peerName, initialMessage, peerId, productId) => {
          try {
            if (!peerId) {
              pushToast({ type: 'error', title: 'Error', message: 'Seller information is missing.' });
              return null;
            }
            const res = await apiClient.post('/chat/start-by-id', { userId: peerId, productId });
            if (res.success && res.conversationId) {
               // Join the socket room first
               if (socket) socket.emit("joinChat", res.conversationId);

               // Send the initial pickup request message via socket
               if (initialMessage && socket) {
                 socket.emit("sendMessage", {
                   conversationId: res.conversationId,
                   text: initialMessage,
                   receiverId: peerId,
                 });
               }

               // Await conversation list refresh so MessagesPage can find the chat immediately
               await fetchConversations();
               return res.conversationId;
            }
          } catch (err) {
            pushToast({ type: 'error', title: 'Chat Failed', message: err.message || 'Could not connect to the seller.' });
            console.error("Failed to start chat", err);
          }
          return null;
        }
      },
      admin: {
        users: () => apiClient.get('/admin/users').then(res => res.users || []),
        listings: () => apiClient.get('/admin/products').then(res => res.products || []),
        ngos: () => apiClient.get('/admin/ngos').then(res => res.ngos || []),
        reviews: () => apiClient.get('/admin/reviews').then(res => res.reviews || []),
        reports: () => apiClient.get('/admin/reports').then(res => res.reports || []),
        getStats: () => apiClient.get('/admin/dashboard').then(res => res.stats),
        updateRole: (id, role) => apiClient.patch(`/admin/users/${id}/role`, { role }),
        deleteUser: (id) => apiClient.delete(`/admin/users/${id}`),
        deleteProduct: (id) => apiClient.delete(`/admin/products/${id}`),
        updateProductStatus: (id, status) => apiClient.patch(`/admin/products/${id}/status`, { status }),
        deleteReview: (id) => apiClient.delete(`/admin/reviews/${id}`),
        verifyNGO: (id, status) => apiClient.patch(`/admin/ngos/${id}/verify`, { status }),
        resolveReport: (id, action) => apiClient.patch(`/admin/reports/${id}/resolve`, { action }),
        getSliders: (type) => apiClient.get(`/admin/sliders${type ? `?type=${type}` : ''}`).then(res => res.sliders || []),
        createSlider: (data) => apiClient.post('/admin/sliders', data),
        deleteSlider: (id) => apiClient.delete(`/admin/sliders/${id}`),
        updateSliderStatus: (id, active) => apiClient.patch(`/admin/sliders/${id}/status`, { active }),
        getPremiumRequests: () => apiClient.get('/admin/products/premium-requests').then(res => res.products || []),
        verifyPremiumAd: (id, status) => apiClient.patch(`/admin/products/${id}/verify-premium`, { status }),
        categories: () => apiClient.get('/admin/categories').then(res => res.categories || []),
        createCategory: (data) => apiClient.post('/admin/categories', data),
        updateCategory: (id, data) => apiClient.put(`/admin/categories/${id}`, data),
        deleteCategory: (id) => apiClient.delete(`/admin/categories/${id}`),
        broadcastMessage: (data) => apiClient.post('/admin/broadcast', data),
        getInsights: (params) => apiClient.get('/admin/insights', { params }).then(res => res.insights),
        getAdmins: () => apiClient.get('/admin/admins').then(res => res.admins || []),
        addAdmin: (data) => apiClient.post('/admin/admins', data),
        updateAdmin: (id, data) => apiClient.put(`/admin/admins/${id}`, data),
        deleteAdmin: (id) => apiClient.delete(`/admin/users/${id}`),
      },
      user: {
        ads: myAds,
        postAd: async (ad) => {
          const backendAd = {
            mainCategory: ad.categoryId || 'General',
            subCategory: 'General', 
            title: ad.title,
            description: ad.description,
            price: Number(ad.price) || 0,
            listingType: ad.mode === 'donate' ? 'donate' : 'sell',
            condition: ad.condition ? ad.condition.replace('Used - ', '') : 'Good', 
            location: { city: ad.location || 'Unknown', country: 'Pakistan' },
            images: (ad.images || []).map(url => ({ public_id: 'mock', url })), 
            status: 'available',
            contactName: ad.contactName,
            contactPhone: ad.contactPhone,
            designatedNgo: ad.designatedNgo,
            isPremium: ad.isPremium,
            premiumReceipt: ad.premiumReceipt
          };
          if (!['New', 'Like New', 'Good', 'Fair', 'Used'].includes(backendAd.condition)) backendAd.condition = 'Good'; 

          const res = await catalogService.createProduct(backendAd);
          if (res.success && res.product) {
            const formatted = {
               id: res.product._id,
               title: res.product.title,
               price: res.product.price,
               currency: 'Rs.',
               mode: res.product.listingType,
               status: res.product.status === 'available' ? 'active' : res.product.status,
               postedAt: res.product.createdAt,
               images: (res.product.images || []).map(img => img.url || img)
            };
            setMyAds(prev => [formatted, ...prev]);
          }
          return res;
        },
        deleteAd: async (id) => {
          const res = await catalogService.deleteProduct(id);
          if (res.success) setMyAds(prev => prev.filter(ad => ad.id !== id));
          return res;
        },
        updateAd: async (id, ad) => {
          const backendAd = {
            mainCategory: ad.categoryId || 'General',
            subCategory: 'General', 
            title: ad.title,
            description: ad.description,
            price: Number(ad.price) || 0,
            listingType: ad.mode === 'donate' ? 'donate' : 'sell',
            condition: ad.condition ? ad.condition.replace('Used - ', '') : 'Good', 
            location: { city: ad.location || 'Unknown', country: 'Pakistan' },
            images: (ad.images || []).map(url => typeof url === 'object' ? url : { public_id: 'mock', url }), 
            contactName: ad.contactName,
            contactPhone: ad.contactPhone,
            designatedNgo: ad.designatedNgo,
            isPremium: ad.isPremium,
            premiumReceipt: ad.premiumReceipt
          };

          const res = await catalogService.updateProduct(id, backendAd);
          if (res.success && res.product) {
             setMyAds(prev => prev.map(a => a.id === id ? {
               ...a,
               ...res.product,
               id: res.product._id,
               title: res.product.title,
               price: res.product.price,
               mode: res.product.listingType,
               status: res.product.status === 'available' ? 'active' : res.product.status,
               images: (res.product.images || []).map(img => img.url || img)
             } : a));
          }
          return res;
        },
        toggleAdStatus: async (id) => {
          const res = await apiClient.patch(`/product/products/${id}/toggle-status`, {});
          if (res.success) {
            setMyAds(prev => prev.map(ad => {
              if (ad.id !== id) return ad;
              const newStatus = ad.status === 'active' ? 'inactive' : 'active';
              return { ...ad, status: newStatus };
            }));
          }
          return res;
        },
      },
    }),
    [favorites, notifications, conversations, myAds, socket, pushToast, unreadCount, onlineUsers, onlineCounts, authUser],
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

AppDataProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider');
  return ctx;
}
