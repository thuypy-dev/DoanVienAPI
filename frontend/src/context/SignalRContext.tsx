'use client';

import React, { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
import * as signalR from '@microsoft/signalr';
import { useAuth } from './AuthContext';
import { chatApi } from '../api/chatApi';
import type { ChatMessage, ConversationSummary } from '../types';

export interface SignalRContextType {
  messages: ChatMessage[];
  conversations: ConversationSummary[];
  currentRoom: string | null;
  bellCount: number;
  connected: boolean;
  loadingHistory: boolean;
  typingUser: { user: string; isTyping: boolean } | null;
  sendMessage: (messageText: string, roomId?: string, receiver?: string) => Promise<void>;
  sendTyping: (isTyping: boolean, roomId?: string) => Promise<void>;
  joinRoom: (roomId: string) => Promise<void>;
  leaveRoom: (roomId: string) => Promise<void>;
  switchRoom: (roomId: string | null) => Promise<void>;
  clearBell: (roomId?: string) => Promise<void>;
  reloadHistory: (roomId?: string) => Promise<void>;
  reloadConversations: () => Promise<void>;
}

const SignalRContext = createContext<SignalRContextType | undefined>(undefined);

export const SignalRProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, user, isAdmin } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [currentRoom, setCurrentRoom] = useState<string | null>(null);
  const [typingUser, setTypingUser] = useState<{ user: string; isTyping: boolean } | null>(null);
  const [bellCount, setBellCount] = useState<number>(0);
  const [connected, setConnected] = useState<boolean>(false);
  const [loadingHistory, setLoadingHistory] = useState<boolean>(true);
  const connectionRef = useRef<signalR.HubConnection | null>(null);
  const currentRoomRef = useRef<string | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Giữ ref đồng bộ với currentRoom state
  useEffect(() => {
    currentRoomRef.current = currentRoom;
  }, [currentRoom]);

  const hubUrl = process.env.NEXT_PUBLIC_HUB_URL || '/chathub';

  // 1. Tải danh sách các cuộc hội thoại (dành cho Cán bộ / Admin)
  const fetchConversations = useCallback(async () => {
    if (!isAuthenticated || !isAdmin) return;
    try {
      const data = await chatApi.getConversations();
      setConversations(data);
    } catch (err) {
      console.warn('Lỗi tải danh sách hội thoại:', err);
    }
  }, [isAuthenticated, isAdmin]);

  // 2. Tải lịch sử tin nhắn từ database
  const fetchHistory = useCallback(
    async (roomId?: string) => {
      if (!isAuthenticated) return;
      try {
        setLoadingHistory(true);
        const targetRoom = roomId !== undefined ? roomId : currentRoomRef.current || undefined;
        const history = await chatApi.getMessages(targetRoom);
        setMessages(history);
        const count = await chatApi.getUnreadCount();
        setBellCount(count);
      } catch (err) {
        console.warn('Lỗi tải lịch sử tin nhắn:', err);
      } finally {
        setLoadingHistory(false);
      }
    },
    [isAuthenticated]
  );

  useEffect(() => {
    fetchHistory();
    if (isAdmin) {
      fetchConversations();
    }
  }, [fetchHistory, fetchConversations, isAdmin]);

  // 3. Quản lý kết nối SignalR Hub duy nhất toàn ứng dụng
  useEffect(() => {
    if (!isAuthenticated) {
      if (connectionRef.current) {
        connectionRef.current.stop().catch(() => {});
        connectionRef.current = null;
        setConnected(false);
      }
      return;
    }

    let isMounted = true;

    // Custom logger để lọc bỏ thông báo abort do StrictMode của React / Next.js
    const customLogger: signalR.ILogger = {
      log: (logLevel, message) => {
        if (
          message.includes('stopped during negotiation') ||
          message.includes('stopped by user') ||
          message.includes('The connection was stopped during negotiation')
        ) {
          return;
        }
        if (logLevel >= signalR.LogLevel.Error) {
          console.error(`[SignalR] ${message}`);
        } else if (logLevel >= signalR.LogLevel.Warning) {
          console.warn(`[SignalR] ${message}`);
        }
      },
    };

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(hubUrl, {
        withCredentials: true,
        skipNegotiation: false,
        transport: signalR.HttpTransportType.WebSockets | signalR.HttpTransportType.LongPolling,
      })
      .withAutomaticReconnect()
      .configureLogging(customLogger)
      .build();

    // Nhận tin nhắn Realtime (hỗ trợ cả chuẩn cũ và chuẩn mở rộng theo room)
    connection.on(
      'ReceiveMessage',
      (
        senderUser: string,
        messageText: string,
        senderType?: string,
        timestamp?: string,
        targetRoom?: string
      ) => {
        if (!isMounted) return;

        const newMsg: ChatMessage = {
          user: senderUser,
          message: messageText,
          timestamp: timestamp || new Date().toISOString(),
          isRead: false,
          senderType: senderType,
          roomId: targetRoom,
        };

        const activeRoom = currentRoomRef.current;

        // Nếu người dùng đang trong phòng targetRoom hoặc cả hai đều ở phòng chung
        if (!targetRoom || !activeRoom || targetRoom === activeRoom) {
          setMessages((prev) => [...prev, newMsg]);
        }

        // Tự động cập nhật preview hội thoại cho cán bộ
        if (targetRoom) {
          setConversations((prev) => {
            const index = prev.findIndex((c) => c.roomId === targetRoom);
            if (index >= 0) {
              const updated = [...prev];
              updated[index] = {
                ...updated[index],
                lastMessage: messageText,
                lastTime: timestamp || new Date().toISOString(),
                unreadCount:
                  activeRoom === targetRoom
                    ? 0
                    : updated[index].unreadCount + (senderType !== 'Admin' ? 1 : 0),
              };
              return updated.sort(
                (a, b) => new Date(b.lastTime).getTime() - new Date(a.lastTime).getTime()
              );
            }
            return prev;
          });
        }
      }
    );

    // Cập nhật danh sách hội thoại từ server
    connection.on(
      'ReceiveConversationUpdate',
      (roomId: string, senderUser: string, messageText: string, timestamp: string) => {
        if (!isMounted) return;
        setConversations((prev) => {
          const index = prev.findIndex((c) => c.roomId === roomId);
          const time = timestamp || new Date().toISOString();
          if (index >= 0) {
            const updated = [...prev];
            const isViewingThisRoom = currentRoomRef.current === roomId;
            updated[index] = {
              ...updated[index],
              lastMessage: messageText,
              lastTime: time,
              unreadCount: isViewingThisRoom ? 0 : updated[index].unreadCount + 1,
            };
            return updated.sort(
              (a, b) => new Date(b.lastTime).getTime() - new Date(a.lastTime).getTime()
            );
          } else {
            // Thêm hội thoại mới nếu chưa có
            const cat = roomId.toLowerCase().includes('phongtrao')
              ? 'phongtrao'
              : roomId.toLowerCase().includes('doanphi')
              ? 'doanphi'
              : roomId.toLowerCase().includes('sodoan')
              ? 'sodoan'
              : roomId.toLowerCase().includes('bot')
              ? 'bot'
              : 'chung';
            return [
              {
                roomId,
                user: senderUser,
                lastMessage: messageText,
                lastTime: time,
                unreadCount: 1,
                category: cat,
              },
              ...prev,
            ];
          }
        });
      }
    );

    // Nhận trạng thái soạn tin nhắn (Typing indicator)
    connection.on('ReceiveTyping', (typingUserName: string, isTyping: boolean) => {
      if (!isMounted) return;

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      if (isTyping) {
        setTypingUser({ user: typingUserName, isTyping: true });
        typingTimeoutRef.current = setTimeout(() => {
          setTypingUser(null);
        }, 4000);
      } else {
        setTypingUser(null);
      }
    });

    // Cập nhật chuông thông báo
    connection.on('UpdateBellCount', () => {
      if (!isMounted) return;
      chatApi
        .getUnreadCount()
        .then(setBellCount)
        .catch(() => {
          setBellCount((prev) => prev + 1);
        });
    });

    connection
      .start()
      .then(() => {
        if (isMounted) {
          setConnected(true);
        }
      })
      .catch((err: any) => {
        const msg = String(err?.message || err || '');
        if (!isMounted || msg.includes('stopped during negotiation')) {
          return;
        }
        console.warn('SignalR Hub Connection error:', err);
        if (isMounted) {
          setConnected(false);
        }
      });

    connectionRef.current = connection;

    return () => {
      isMounted = false;
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      if (
        connection.state === signalR.HubConnectionState.Connected ||
        connection.state === signalR.HubConnectionState.Connecting
      ) {
        connection.stop().catch(() => {});
      }
    };
  }, [isAuthenticated, hubUrl]);

  // 4. Tham gia và rời phòng
  const joinRoom = useCallback(async (roomId: string) => {
    if (connectionRef.current && connectionRef.current.state === signalR.HubConnectionState.Connected) {
      await connectionRef.current.invoke('JoinRoom', roomId);
    }
  }, []);

  const leaveRoom = useCallback(async (roomId: string) => {
    if (connectionRef.current && connectionRef.current.state === signalR.HubConnectionState.Connected) {
      await connectionRef.current.invoke('LeaveRoom', roomId);
    }
  }, []);

  // 5. Chuyển đổi phòng chat chủ động
  const switchRoom = useCallback(
    async (roomId: string | null) => {
      const prevRoom = currentRoomRef.current;
      if (prevRoom && prevRoom !== roomId) {
        await leaveRoom(prevRoom);
      }

      setCurrentRoom(roomId);
      currentRoomRef.current = roomId;

      if (roomId) {
        await joinRoom(roomId);
      }

      // Tải tin nhắn của phòng mới
      await fetchHistory(roomId || undefined);

      // Đánh dấu đã đọc phòng này
      if (roomId) {
        try {
          await chatApi.markRead(roomId);
          setConversations((prev) =>
            prev.map((c) => (c.roomId === roomId ? { ...c, unreadCount: 0 } : c))
          );
        } catch {
          // Ignore
        }
      }
    },
    [joinRoom, leaveRoom, fetchHistory]
  );

  // 6. Gửi tin nhắn (hỗ trợ phòng hoặc gửi chung)
  const sendMessage = useCallback(
    async (messageText: string, roomId?: string, receiver?: string) => {
      if (connectionRef.current && connectionRef.current.state === signalR.HubConnectionState.Connected) {
        const sender = isAdmin ? 'Admin' : user?.hoTen || user?.mssv || 'Sinh viên';
        const targetRoom = roomId !== undefined ? roomId : currentRoomRef.current || undefined;

        if (targetRoom || receiver) {
          await connectionRef.current.invoke(
            'SendMessageToRoom',
            sender,
            messageText,
            targetRoom || null,
            receiver || null
          );
        } else {
          await connectionRef.current.invoke('SendMessage', sender, messageText);
        }
      } else {
        throw new Error('Chưa kết nối được đến máy chủ trò chuyện realtime!');
      }
    },
    [user, isAdmin]
  );

  // 7. Gửi trạng thái đang gõ phím
  const sendTyping = useCallback(
    async (isTyping: boolean, roomId?: string) => {
      if (connectionRef.current && connectionRef.current.state === signalR.HubConnectionState.Connected) {
        const sender = isAdmin ? 'Cán bộ Đoàn' : user?.hoTen || user?.mssv || 'Sinh viên';
        const targetRoom = roomId !== undefined ? roomId : currentRoomRef.current || '';
        await connectionRef.current.invoke('SendTyping', targetRoom, sender, isTyping);
      }
    },
    [user, isAdmin]
  );

  // 8. Xóa chuông thông báo
  const clearBell = useCallback(async (roomId?: string) => {
    try {
      await chatApi.markRead(roomId);
      setBellCount(0);
    } catch {
      setBellCount(0);
    }
  }, []);

  return (
    <SignalRContext.Provider
      value={{
        messages,
        conversations,
        currentRoom,
        bellCount,
        connected,
        loadingHistory,
        typingUser,
        sendMessage,
        sendTyping,
        joinRoom,
        leaveRoom,
        switchRoom,
        clearBell,
        reloadHistory: fetchHistory,
        reloadConversations: fetchConversations,
      }}
    >
      {children}
    </SignalRContext.Provider>
  );
};

export const useSignalR = () => {
  const context = useContext(SignalRContext);
  if (!context) {
    throw new Error('useSignalR must be used within a SignalRProvider');
  }
  return context;
};
