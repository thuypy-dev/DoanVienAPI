import axiosClient from './axiosClient';
import type { ChatMessage, ConversationSummary } from '../types';

export const chatApi = {
  // Lấy danh sách tin nhắn (chung hoặc theo phòng cụ thể)
  getMessages: async (roomId?: string, limit: number = 100): Promise<ChatMessage[]> => {
    const params = new URLSearchParams();
    if (roomId) params.append('roomId', roomId);
    if (limit) params.append('limit', limit.toString());
    const response = await axiosClient.get<ChatMessage[]>(`/Chat/messages?${params.toString()}`);
    return response.data;
  },

  // Lấy danh sách các cuộc hội thoại (dành cho Cán bộ / Admin)
  getConversations: async (): Promise<ConversationSummary[]> => {
    const response = await axiosClient.get<ConversationSummary[]>('/Chat/conversations');
    return response.data;
  },

  // Đánh dấu đã đọc tất cả tin nhắn (hoặc theo phòng)
  markRead: async (roomId?: string): Promise<{ message: string }> => {
    const url = roomId ? `/Chat/mark-read?roomId=${encodeURIComponent(roomId)}` : '/Chat/mark-read';
    const response = await axiosClient.post<{ message: string }>(url);
    return response.data;
  },

  // Lấy số lượng tin nhắn chưa đọc
  getUnreadCount: async (): Promise<number> => {
    const response = await axiosClient.get<number>('/Chat/unread-count');
    return response.data;
  },

  // Hỏi đáp trực tiếp với AI Bot (REST fallback)
  askBot: async (question: string): Promise<{ question: string; answer: string; timestamp: string }> => {
    const response = await axiosClient.post<{ question: string; answer: string; timestamp: string }>('/Chat/ask-bot', {
      question,
    });
    return response.data;
  },
};
