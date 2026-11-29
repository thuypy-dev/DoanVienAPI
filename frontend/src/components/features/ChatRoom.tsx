'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useSignalR } from '../../hooks/useSignalR';
import { useAuth } from '../../context/AuthContext';
import type { ConversationSummary } from '../../types';
import {
  Send,
  MessageSquare,
  Radio,
  Shield,
  User,
  RotateCcw,
  CheckCheck,
  Search,
  Bot,
  ShieldCheck,
  DollarSign,
  FileText,
  HelpCircle,
  Clock,
  Layers,
  Award,
  ChevronRight,
  Filter,
  Bell,
  GraduationCap,
  X,
} from 'lucide-react';

// Mẫu câu trả lời nhanh dành cho Cán bộ Đoàn
const QUICK_REPLIES = [
  'Chào bạn! Đoàn đã tiếp nhận thông tin và đang xử lý.',
  'Bạn vui lòng cung cấp MSSV và hình ảnh minh chứng để cán bộ đối soát nhé!',
  'Sổ đoàn của bạn đã được ký duyệt, bạn có thể đến VP Đoàn (A-01.02) để nhận.',
  'Đoàn phí của bạn đã được cập nhật "Đã nộp" thành công trên hệ thống!',
  'Điểm rèn luyện của hoạt động này sẽ được đồng bộ vào cuối tuần này bạn nhé.',
];

// Câu hỏi thường gặp dành cho Sinh viên
const FAQ_SUGGESTIONS = [
  { label: '📌 Cách tính điểm rèn luyện?', text: 'Quy định tính điểm rèn luyện như thế nào?' },
  { label: '💳 Nộp đoàn phí online?', text: 'Hướng dẫn nộp đoàn phí và đóng tiền qua tài khoản nào?' },
  { label: '📑 Rút sổ đoàn tốt nghiệp?', text: 'Thủ tục rút sổ đoàn khi tốt nghiệp hoặc chuyển trường?' },
  { label: '⭐ Tiêu chuẩn Đoàn viên ưu tú?', text: 'Tiêu chuẩn xét Đoàn viên ưu tú cần điều kiện gì?' },
];

export const ChatRoom: React.FC = () => {
  const {
    messages,
    conversations,
    currentRoom,
    connected,
    loadingHistory,
    typingUser,
    sendMessage,
    sendTyping,
    switchRoom,
    clearBell,
    reloadHistory,
    reloadConversations,
  } = useSignalR();

  const { user, isAdmin } = useAuth();
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'phongtrao' | 'doanphi' | 'sodoan' | 'bot'>('all');
  const [selectedLop, setSelectedLop] = useState<string>('ALL');
  const [groupByLop, setGroupByLop] = useState<boolean>(true);
  const [newMsgNotice, setNewMsgNotice] = useState<{ roomId: string; user: string; lop?: string; text: string } | null>(null);
  const [studentTopic, setStudentTopic] = useState<'bot' | 'phongtrao' | 'doanphi' | 'sodoan' | 'chung'>('bot');
  const bottomRef = useRef<HTMLDivElement>(null);
  const typingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const prevTotalUnreadRef = useRef<number>(0);

  // MSSV của sinh viên hiện tại
  const myMssv = user?.mssv || 'SINHVIEN';

  // Khởi tạo phòng cho Sinh viên khi vào trang
  useEffect(() => {
    if (!isAdmin && user) {
      const initialRoom = studentTopic === 'bot' 
        ? `bot_${myMssv}` 
        : studentTopic === 'chung'
        ? `room_${myMssv}`
        : `room_${studentTopic}_${myMssv}`;
      switchRoom(initialRoom);
    }
  }, [isAdmin, user, studentTopic, myMssv, switchRoom]);

  // Cuộn xuống tin nhắn mới nhất
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loadingHistory, typingUser]);

  // Khi vào phòng chat, xóa thông báo
  useEffect(() => {
    clearBell(currentRoom || undefined);
  }, [clearBell, currentRoom]);

  // Xử lý gửi tin nhắn
  const handleSend = async (customText?: string) => {
    const textToSend = customText || inputText.trim();
    if (!textToSend || !connected || sending) return;

    try {
      setSending(true);
      if (isAdmin) {
        // Cán bộ gửi trong phòng đang chọn
        await sendMessage(textToSend, currentRoom || undefined);
      } else {
        // Sinh viên gửi theo chủ đề đã chọn
        const targetRoom = studentTopic === 'bot'
          ? `bot_${myMssv}`
          : studentTopic === 'chung'
          ? `room_${myMssv}`
          : `room_${studentTopic}_${myMssv}`;
        
        const receiver = studentTopic === 'bot' ? 'BOT' : undefined;
        await sendMessage(textToSend, targetRoom, receiver);
      }
      if (!customText) {
        setInputText('');
      }
      // Báo dừng gõ
      sendTyping(false, currentRoom || undefined);
    } catch (err: any) {
      alert(err.message || 'Không thể gửi tin nhắn.');
    } finally {
      setSending(false);
    }
  };

  // Bắt sự kiện gõ phím để bắn trạng thái "đang soạn thảo"
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputText(e.target.value);
    sendTyping(true, currentRoom || undefined);

    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
    }
    typingTimerRef.current = setTimeout(() => {
      sendTyping(false, currentRoom || undefined);
    }, 2500);
  };

  // Tổng số tin nhắn mới chưa đọc & phát hiện tin nhắn mới đến cho Admin
  const totalUnread = useMemo(
    () => conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0),
    [conversations]
  );

  useEffect(() => {
    if (isAdmin && totalUnread > prevTotalUnreadRef.current) {
      const latestUnread = conversations.find((c) => c.unreadCount > 0 && c.roomId !== currentRoom);
      if (latestUnread) {
        setNewMsgNotice({
          roomId: latestUnread.roomId,
          user: latestUnread.user,
          lop: latestUnread.lop,
          text: latestUnread.lastMessage,
        });
      }
    }
    prevTotalUnreadRef.current = totalUnread;
  }, [totalUnread, conversations, currentRoom, isAdmin]);

  // Danh sách các Lớp có cuộc hội thoại + số tin mới theo lớp
  const lopStats = useMemo(() => {
    const map = new Map<string, { count: number; unread: number }>();
    conversations.forEach((c) => {
      const lopName = c.lop?.trim() || 'Chưa phân lớp';
      const existing = map.get(lopName) || { count: 0, unread: 0 };
      map.set(lopName, {
        count: existing.count + 1,
        unread: existing.unread + (c.unreadCount || 0),
      });
    });
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [conversations]);

  // Lọc danh sách hội thoại cho Admin
  const filteredConversations = useMemo(() => {
    return conversations.filter((c) => {
      // Lọc theo Lớp
      if (selectedLop !== 'ALL') {
        const lopName = c.lop?.trim() || 'Chưa phân lớp';
        if (lopName !== selectedLop) return false;
      }
      // Lọc theo Category
      if (selectedCategory !== 'all') {
        const cat = c.category || (
          c.roomId.toLowerCase().includes('phongtrao') ? 'phongtrao' :
          c.roomId.toLowerCase().includes('doanphi') ? 'doanphi' :
          c.roomId.toLowerCase().includes('sodoan') ? 'sodoan' :
          c.roomId.toLowerCase().includes('bot') ? 'bot' : 'chung'
        );
        if (cat !== selectedCategory) return false;
      }
      // Lọc theo tìm kiếm
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        return (
          c.user.toLowerCase().includes(q) ||
          (c.mssv || '').toLowerCase().includes(q) ||
          (c.lop || '').toLowerCase().includes(q) ||
          c.roomId.toLowerCase().includes(q) ||
          c.lastMessage.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [conversations, selectedLop, selectedCategory, searchQuery]);

  // Nhóm các cuộc hội thoại đã lọc theo Lớp
  const groupedConversations = useMemo(() => {
    const groups = new Map<string, ConversationSummary[]>();
    filteredConversations.forEach((c) => {
      const lopName = c.lop?.trim() || 'Chưa phân lớp';
      const list = groups.get(lopName) || [];
      list.push(c);
      groups.set(lopName, list);
    });
    return Array.from(groups.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [filteredConversations]);

  // Chuyển đổi tên chủ đề hiển thị
  const getCategoryBadge = (roomId: string) => {
    const r = roomId.toLowerCase();
    if (r.includes('phongtrao')) {
      return { label: 'Phong trào & ĐRL', color: 'bg-emerald-100 text-emerald-800 border-emerald-200', icon: Layers };
    }
    if (r.includes('doanphi')) {
      return { label: 'Đoàn phí', color: 'bg-amber-100 text-amber-800 border-amber-200', icon: DollarSign };
    }
    if (r.includes('sodoan')) {
      return { label: 'Sổ đoàn & Hồ sơ', color: 'bg-[#EDF2FA] text-[#0A2540] border-[#D4DFEF]', icon: FileText };
    }
    if (r.includes('bot')) {
      return { label: 'Trợ lý AI', color: 'bg-[#EDF2FA] text-[#0A2540] border-[#D4DFEF]', icon: Bot };
    }
    return { label: 'Hỗ trợ chung', color: 'bg-blue-100 text-blue-800 border-blue-200', icon: MessageSquare };
  };

  // Xác định tin nhắn do mình gửi
  const checkIsMe = (sender: string, senderType?: string) => {
    if (isAdmin) {
      return senderType === 'Admin' || sender.toLowerCase().includes('admin') || sender.toLowerCase().includes('quản trị');
    }
    const myName = (user?.hoTen || '').toLowerCase();
    return sender.toLowerCase() === myName || sender.toLowerCase() === myMssv.toLowerCase();
  };

  return (
    <div className="h-[calc(100vh-4rem)] w-full flex flex-col bg-white overflow-hidden">
      {/* Header tổng đài */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 text-white px-5 py-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md">
            <MessageSquare className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold flex items-center gap-2 text-white">
              <span>{isAdmin ? 'Tổng Đài Hỗ Trợ Đoàn Hội - Helpdesk Realtime' : 'Hỗ Trợ & Giải Đáp Đoàn Viên'}</span>
              {isAdmin && (
                <span className="rounded-md bg-blue-500/20 px-2 py-0.5 text-[11px] font-semibold text-blue-300 border border-blue-400/30">
                  {user?.chucVuDoan || 'Cán bộ Ban Chấp Hành'}
                </span>
              )}
              {isAdmin && totalUnread > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#C81E1E] px-2.5 py-0.5 text-[11px] font-bold text-white animate-pulse">
                  <Bell className="h-3 w-3" />
                  {totalUnread} tin nhắn mới
                </span>
              )}
            </h2>
            <p className="text-[11px] text-slate-300">
              {isAdmin
                ? 'Hệ thống tiếp nhận & xử lý phản hồi sinh viên theo từng chuyên môn'
                : 'Trao đổi trực tuyến 24/7 với Trợ lý ảo AI & Cán bộ Đoàn'}
            </p>
          </div>
        </div>

        {/* Trạng thái kết nối & Nút làm mới */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              reloadHistory(currentRoom || undefined);
              if (isAdmin) reloadConversations();
            }}
            className="rounded-lg p-2 text-slate-300 hover:text-white hover:bg-slate-800 transition"
            title="Làm mới dữ liệu"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button
            onClick={() => clearBell(currentRoom || undefined)}
            className="rounded-lg p-2 text-slate-300 hover:text-white hover:bg-slate-800 transition"
            title="Đánh dấu tất cả đã đọc"
          >
            <CheckCheck className="h-4 w-4" />
          </button>

          <div
            className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              connected
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
            }`}
          >
            <Radio className={`h-3 w-3 ${connected ? 'animate-pulse text-emerald-400' : 'text-rose-400'}`} />
            <span className="hidden sm:inline">{connected ? 'SignalR Trực tuyến' : 'Đang kết nối lại...'}</span>
          </div>
        </div>
      </div>

      {/* Banner thông báo khi có tin nhắn mới đến từ lớp khác */}
      {isAdmin && newMsgNotice && (
        <div className="bg-[#FEF2F2] border-b border-rose-200 px-5 py-2 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 text-xs text-[#991B1B] min-w-0">
            <Bell className="h-4 w-4 text-[#C81E1E] shrink-0 animate-bounce" />
            <span className="font-bold shrink-0">Tin nhắn mới</span>
            <span className="truncate">
              từ <strong>{newMsgNotice.user}</strong>
              {newMsgNotice.lop ? ` (${newMsgNotice.lop})` : ''}: &quot;{newMsgNotice.text}&quot;
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                switchRoom(newMsgNotice.roomId);
                setNewMsgNotice(null);
              }}
              className="rounded-md bg-[#C81E1E] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#991B1B] transition cursor-pointer"
            >
              Xem ngay
            </button>
            <button
              type="button"
              onClick={() => setNewMsgNotice(null)}
              className="rounded-md p-1 text-rose-500 hover:bg-rose-100 transition cursor-pointer"
              aria-label="Đóng thông báo"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
      {/* Nội dung chat */}
      <div className="flex-1 flex overflow-hidden">
        {/* Danh sách hội thoại (Admin) */}
        {isAdmin && (
          <aside className="w-80 sm:w-96 border-r border-slate-200 bg-slate-50/70 flex flex-col shrink-0">
            {/* Thanh tìm kiếm & Lọc theo Lớp */}
            <div className="p-3 border-b border-slate-200 bg-white space-y-2.5">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Tìm tên, MSSV, lớp, phòng..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-md border border-[#D4D4CE] focus:outline-none focus:border-[#0047AB] bg-[#F7F7F5]"
                />
              </div>

              {/* Bộ lọc Lớp / Chi đoàn & Chế độ nhóm theo Lớp */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <GraduationCap className="absolute left-2.5 top-2 h-3.5 w-3.5 text-[#0047AB] pointer-events-none" />
                  <select
                    value={selectedLop}
                    onChange={(e) => setSelectedLop(e.target.value)}
                    className="w-full pl-8 pr-2 py-1.5 text-xs font-semibold rounded-md border border-[#D4D4CE] bg-white text-[#141619] focus:outline-none focus:border-[#0047AB]"
                  >
                    <option value="ALL">
                      Tất cả lớp ({conversations.length}){totalUnread > 0 ? ` • ${totalUnread} mới` : ''}
                    </option>
                    {lopStats.map(([lopName, st]) => (
                      <option key={lopName} value={lopName}>
                        Lớp {lopName} ({st.count}){st.unread > 0 ? ` • ${st.unread} tin mới` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => setGroupByLop((prev) => !prev)}
                  title="Bật/tắt chia nhóm danh sách theo Lớp"
                  className={`px-2.5 py-1.5 rounded-md text-[11px] font-semibold border transition shrink-0 cursor-pointer ${
                    groupByLop
                      ? 'bg-[#EDF2FA] text-[#0047AB] border-[#D4DFEF]'
                      : 'bg-white text-[#5A606B] border-[#D4D4CE] hover:bg-[#F7F7F5]'
                  }`}
                >
                  Chia lớp
                </button>
              </div>

              {/* Tabs lọc theo chuyên môn */}
              <div className="flex gap-1 mt-2.5 overflow-x-auto pb-1 scrollbar-none text-[11px] font-semibold">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={`px-2.5 py-1 rounded-lg shrink-0 transition ${
                    selectedCategory === 'all'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Tất cả ({conversations.length})
                </button>
                <button
                  onClick={() => setSelectedCategory('phongtrao')}
                  className={`px-2.5 py-1 rounded-lg shrink-0 transition flex items-center gap-1 ${
                    selectedCategory === 'phongtrao'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <Layers className="h-3 w-3" />
                  Phong trào
                </button>
                <button
                  onClick={() => setSelectedCategory('doanphi')}
                  className={`px-2.5 py-1 rounded-lg shrink-0 transition flex items-center gap-1 ${
                    selectedCategory === 'doanphi'
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <DollarSign className="h-3 w-3" />
                  Đoàn phí
                </button>
                <button
                  onClick={() => setSelectedCategory('sodoan')}
                  className={`px-2.5 py-1 rounded-lg shrink-0 transition flex items-center gap-1 ${
                    selectedCategory === 'sodoan'
                      ? 'bg-[#0047AB] text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <FileText className="h-3 w-3" />
                  Sổ đoàn
                </button>
                <button
                  onClick={() => setSelectedCategory('bot')}
                  className={`px-2.5 py-1 rounded-lg shrink-0 transition flex items-center gap-1 ${
                    selectedCategory === 'bot'
                      ? 'bg-[#0047AB] text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <Bot className="h-3 w-3" />
                  AI Bot
                </button>
              </div>
            </div>

            {/* Danh sách các cuộc trò chuyện (Chia theo Lớp hoặc Phẳng) */}
            <div className="flex-1 overflow-y-auto">
              {filteredConversations.length === 0 ? (
                <div className="p-8 text-center text-slate-400">
                  <Filter className="h-8 w-8 mx-auto mb-2 text-slate-300" />
                  <p className="text-xs font-medium">Không tìm thấy yêu cầu hỗ trợ nào</p>
                </div>
              ) : groupByLop ? (
                <div>
                  {groupedConversations.map(([lopName, convList]) => {
                    const groupUnread = convList.reduce((s, c) => s + (c.unreadCount || 0), 0);
                    return (
                      <div key={lopName} className="border-b border-[#E4E4E0] last:border-b-0">
                        <div className="sticky top-0 z-10 bg-[#F7F7F5] px-3.5 py-2 border-b border-[#E4E4E0] flex items-center justify-between">
                          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#0A2540]">
                            <GraduationCap className="h-3.5 w-3.5 text-[#0047AB]" />
                            <span>Lớp: {lopName}</span>
                            <span className="font-mono-num text-[#5A606B] font-medium">({convList.length})</span>
                          </div>
                          {groupUnread > 0 && (
                            <span className="font-mono-num rounded-full bg-[#C81E1E] px-2 py-0.5 text-[10px] font-bold text-white">
                              {groupUnread} mới
                            </span>
                          )}
                        </div>
                        <div className="divide-y divide-slate-100">
                          {convList.map((conv) => {
                            const isSelected = currentRoom === conv.roomId;
                            const badge = getCategoryBadge(conv.roomId);
                            const Icon = badge.icon;

                            return (
                              <button
                                key={conv.roomId}
                                onClick={() => {
                                  switchRoom(conv.roomId);
                                  if (newMsgNotice?.roomId === conv.roomId) setNewMsgNotice(null);
                                }}
                                className={`w-full text-left p-3.5 transition flex items-start gap-3 relative cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#EDF2FA] border-l-4 border-[#0047AB]'
                                    : conv.unreadCount > 0
                                    ? 'bg-[#FEF2F2]/60 hover:bg-[#FEF2F2]'
                                    : 'bg-white hover:bg-slate-50'
                                }`}
                              >
                                <div className="relative shrink-0">
                                  <div className="h-10 w-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-700 font-bold text-xs">
                                    {conv.user.slice(0, 2).toUpperCase()}
                                  </div>
                                  {conv.unreadCount > 0 && (
                                    <span className="font-mono-num absolute -top-1 -right-1 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-[#C81E1E] text-[9px] font-bold text-white">
                                      {conv.unreadCount}
                                    </span>
                                  )}
                                </div>

                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between gap-1 mb-1">
                                    <h4 className={`text-xs truncate ${conv.unreadCount > 0 ? 'font-extrabold text-[#0A2540]' : 'font-bold text-slate-900'}`}>
                                      {conv.user}
                                    </h4>
                                    <span className="font-mono-num text-[10px] text-slate-400 shrink-0">
                                      {conv.lastTime
                                        ? new Date(conv.lastTime).toLocaleTimeString('vi-VN', {
                                            hour: '2-digit',
                                            minute: '2-digit',
                                          })
                                        : ''}
                                    </span>
                                  </div>

                                  <div className="mb-1 flex flex-wrap items-center gap-1">
                                    <span
                                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold border ${badge.color}`}
                                    >
                                      <Icon className="h-2.5 w-2.5" />
                                      {badge.label}
                                    </span>
                                    {conv.mssv && (
                                      <span className="font-mono-num text-[10px] text-[#5A606B] bg-[#F7F7F5] border border-[#E4E4E0] px-1.5 py-0.5 rounded">
                                        {conv.mssv}
                                      </span>
                                    )}
                                  </div>

                                  <p className={`text-[11px] truncate ${conv.unreadCount > 0 ? 'font-semibold text-[#141619]' : 'text-slate-500'}`}>
                                    {conv.lastMessage || 'Chưa có tin nhắn nào...'}
                                  </p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredConversations.map((conv) => {
                    const isSelected = currentRoom === conv.roomId;
                    const badge = getCategoryBadge(conv.roomId);
                    const Icon = badge.icon;

                    return (
                      <button
                        key={conv.roomId}
                        onClick={() => {
                          switchRoom(conv.roomId);
                          if (newMsgNotice?.roomId === conv.roomId) setNewMsgNotice(null);
                        }}
                        className={`w-full text-left p-3.5 transition flex items-start gap-3 relative cursor-pointer ${
                          isSelected
                            ? 'bg-[#EDF2FA] border-l-4 border-[#0047AB]'
                            : conv.unreadCount > 0
                            ? 'bg-[#FEF2F2]/60 hover:bg-[#FEF2F2]'
                            : 'bg-white hover:bg-slate-50'
                        }`}
                      >
                        <div className="relative shrink-0">
                          <div className="h-10 w-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-700 font-bold text-xs">
                            {conv.user.slice(0, 2).toUpperCase()}
                          </div>
                          {conv.unreadCount > 0 && (
                            <span className="font-mono-num absolute -top-1 -right-1 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-[#C81E1E] text-[9px] font-bold text-white">
                              {conv.unreadCount}
                            </span>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <h4 className={`text-xs truncate ${conv.unreadCount > 0 ? 'font-extrabold text-[#0A2540]' : 'font-bold text-slate-900'}`}>
                              {conv.user}
                            </h4>
                            <span className="font-mono-num text-[10px] text-slate-400 shrink-0">
                              {conv.lastTime
                                ? new Date(conv.lastTime).toLocaleTimeString('vi-VN', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })
                                : ''}
                            </span>
                          </div>

                          <div className="mb-1 flex flex-wrap items-center gap-1">
                            <span
                              className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold border ${badge.color}`}
                            >
                              <Icon className="h-2.5 w-2.5" />
                              {badge.label}
                            </span>
                            {conv.lop && (
                              <span className="font-mono-num text-[10px] font-semibold text-[#0047AB] bg-[#EDF2FA] border border-[#D4DFEF] px-1.5 py-0.5 rounded">
                                {conv.lop}
                              </span>
                            )}
                          </div>

                          <p className={`text-[11px] truncate ${conv.unreadCount > 0 ? 'font-semibold text-[#141619]' : 'text-slate-500'}`}>
                            {conv.lastMessage || 'Chưa có tin nhắn nào...'}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </aside>
        )}

        {/* Khung chat chính */}
        <main className="flex-1 flex flex-col bg-white overflow-hidden">
          {/* THANH TOP CỦA PHÒNG CHAT ĐANG CHỌN */}
          <div className="px-5 py-3 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between shrink-0">
            {isAdmin ? (
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white font-bold text-xs shadow-xs">
                  {currentRoom ? currentRoom.slice(0, 2).toUpperCase() : 'ALL'}
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-slate-800 flex items-center gap-2">
                    <span>{currentRoom ? `Vụ việc: ${currentRoom}` : 'Kênh trao đổi chung'}</span>
                    {currentRoom && (
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getCategoryBadge(currentRoom).color}`}>
                        {getCategoryBadge(currentRoom).label}
                      </span>
                    )}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Chế độ phản hồi hỗ trợ sinh viên thời gian thực
                  </p>
                </div>
              </div>
            ) : (
              /* Dành cho Sinh viên: Chọn Ban hỗ trợ hoặc AI Bot */
              <div className="flex items-center gap-2 overflow-x-auto py-0.5 w-full scrollbar-none">
                <span className="text-xs font-bold text-slate-600 shrink-0 mr-1 flex items-center gap-1">
                  <HelpCircle className="h-3.5 w-3.5 text-blue-600" />
                  Bạn cần hỗ trợ gì?
                </span>

                <button
                  onClick={() => setStudentTopic('bot')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition flex items-center gap-1.5 ${
                    studentTopic === 'bot'
                      ? 'bg-[#0047AB] text-white shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Bot className="h-3.5 w-3.5" />
                  <span>Trợ lý AI (24/7)</span>
                  <Award className="h-3 w-3 text-amber-300" />
                </button>

                <button
                  onClick={() => setStudentTopic('phongtrao')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition flex items-center gap-1.5 ${
                    studentTopic === 'phongtrao'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>Phong trào & ĐRL</span>
                </button>

                <button
                  onClick={() => setStudentTopic('doanphi')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition flex items-center gap-1.5 ${
                    studentTopic === 'doanphi'
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <DollarSign className="h-3.5 w-3.5" />
                  <span>Đoàn phí</span>
                </button>

                <button
                  onClick={() => setStudentTopic('sodoan')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition flex items-center gap-1.5 ${
                    studentTopic === 'sodoan'
                      ? 'bg-[#0047AB] text-white shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Sổ đoàn</span>
                </button>
              </div>
            )}
          </div>

          {/* DÀNH CHO SINH VIÊN: THANH GỢI Ý CÂU HỎI THƯỜNG GẶP */}
          {!isAdmin && (
            <div className="px-4 py-2 bg-[#F7F7F5] border-b border-[#E4E4E0] flex items-center gap-2 overflow-x-auto scrollbar-none">
              <span className="text-[11px] font-bold text-[#0047AB] shrink-0 flex items-center gap-1">
                <Award className="h-3 w-3" />
                Câu hỏi nhanh:
              </span>
              {FAQ_SUGGESTIONS.map((faq, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(faq.text)}
                  className="px-2.5 py-1 rounded-lg bg-white border border-[#D4DFEF] text-indigo-900 text-[11px] font-medium hover:bg-[#EDF2FA] hover:border-indigo-300 transition shrink-0 shadow-2xs"
                >
                  {faq.label}
                </button>
              ))}
            </div>
          )}

          {/* KHUNG HIỂN THỊ TIN NHẮN */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-slate-50/50">
            {loadingHistory ? (
              <div className="flex h-full flex-col items-center justify-center text-center text-slate-400">
                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent mb-2" />
                <p className="text-xs font-medium">Đang tải tin nhắn từ máy chủ...</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center text-slate-400 max-w-sm mx-auto">
                <div className="h-14 w-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                  <Bot className="h-8 w-8" />
                </div>
                <h4 className="text-sm font-bold text-slate-700 mb-1">
                  {!isAdmin && studentTopic === 'bot'
                    ? 'Trợ lý ảo Đoàn Thanh Niên sẵn sàng!'
                    : 'Chưa có tin nhắn nào trong hội thoại này'}
                </h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {!isAdmin && studentTopic === 'bot'
                    ? 'Bạn có thể hỏi bất kỳ câu hỏi nào về quy chế Đoàn, thủ tục sổ đoàn, đoàn phí hoặc điểm rèn luyện.'
                    : 'Gửi tin nhắn đầu tiên để bắt đầu kết nối trực tiếp với Cán bộ Đoàn phụ trách.'}
                </p>
              </div>
            ) : (
              messages.map((msg, index) => {
                const isMe = checkIsMe(msg.user, msg.senderType);
                const isBot = msg.senderType === 'Bot' || msg.user.toLowerCase().includes('bot') || msg.user.toLowerCase().includes('trợ lý');
                const isAdminSender = msg.senderType === 'Admin' || msg.user.toLowerCase().includes('admin') || msg.user.toLowerCase().includes('quản trị');

                return (
                  <div
                    key={msg.id || index}
                    className={`flex items-start gap-2.5 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}
                  >
                    {/* Avatar */}
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold shadow-xs ${
                        isBot
                          ? 'bg-[#0047AB] text-white'
                          : isAdminSender
                          ? 'bg-blue-600 text-white'
                          : isMe
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-300 text-slate-700'
                      }`}
                    >
                      {isBot ? (
                        <Bot className="h-4 w-4" />
                      ) : isAdminSender ? (
                        <Shield className="h-4 w-4" />
                      ) : (
                        <User className="h-4 w-4" />
                      )}
                    </div>

                    {/* Nội dung tin nhắn */}
                    <div className={`max-w-[85%] sm:max-w-lg ${isMe ? 'text-right' : 'text-left'}`}>
                      {/* Tên người gửi */}
                      <div className="text-[11px] font-bold text-slate-500 mb-1 px-1 flex items-center gap-1.5 justify-start">
                        {isBot ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#EDF2FA] px-1.5 py-0.5 text-[10px] font-bold text-[#0047AB] border border-[#D4DFEF]">
                            <Bot className="h-3 w-3" />
                            Trợ lý ảo Đoàn (AI)
                          </span>
                        ) : isAdminSender ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-700 border border-blue-200">
                            <Shield className="h-3 w-3" />
                            Cán bộ BCH Đoàn
                          </span>
                        ) : (
                          <span>{msg.user}</span>
                        )}
                      </div>

                      {/* Bong bóng tin nhắn */}
                      <div
                        className={`inline-block rounded-2xl p-3 shadow-2xs text-left ${
                          isMe
                            ? 'bg-blue-600 text-white rounded-tr-xs'
                            : isBot
                            ? 'bg-[#EDF2FA] border border-[#D4DFEF] text-slate-800 rounded-tl-xs'
                            : 'bg-white border border-slate-200 text-slate-900 rounded-tl-xs'
                        }`}
                      >
                        <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap break-words">
                          {msg.message}
                        </p>

                        {/* Thời gian */}
                        <div
                          className={`text-[10px] mt-1.5 text-right font-medium ${
                            isMe ? 'text-blue-100' : 'text-slate-400'
                          }`}
                        >
                          {msg.timestamp
                            ? new Date(msg.timestamp).toLocaleTimeString('vi-VN', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : ''}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            {/* Trạng thái đang soạn tin (Typing indicator) */}
            {typingUser && (
              <div className="flex items-center gap-2 text-slate-500 text-xs italic px-2">
                <div className="flex space-x-1">
                  <div className="h-2 w-2 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="h-2 w-2 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="h-2 w-2 bg-blue-600 rounded-full animate-bounce"></div>
                </div>
                <span>{typingUser.user} đang soạn tin nhắn...</span>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* DÀNH CHO ADMIN: THANH MẪU TRẢ LỜI NHANH */}
          {isAdmin && (
            <div className="px-3 py-1.5 bg-slate-100/70 border-t border-slate-200 flex items-center gap-2 overflow-x-auto scrollbar-none text-[11px]">
              <span className="font-bold text-slate-500 shrink-0">⚡ Mẫu phản hồi:</span>
              {QUICK_REPLIES.map((reply, idx) => (
                <button
                  key={idx}
                  onClick={() => setInputText(reply)}
                  className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300 transition shrink-0 truncate max-w-[200px]"
                  title={reply}
                >
                  {reply}
                </button>
              ))}
            </div>
          )}

          {/* FORM NHẬP TIN NHẮN */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 bg-white border-t border-slate-200 shrink-0"
          >
            <div className="flex items-center rounded-xl border border-slate-300 bg-white shadow-2xs overflow-hidden focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition">
              {/* Badge người gửi */}
              <span className="bg-slate-100 border-r border-slate-200 px-3 py-2.5 text-xs font-bold text-slate-700 shrink-0 flex items-center gap-1.5">
                {isAdmin ? (
                  <>
                    <Shield className="h-3.5 w-3.5 text-blue-600" />
                    <span className="text-blue-700">{user?.chucVuDoan || 'Cán bộ'}</span>
                  </>
                ) : (
                  <>
                    <User className="h-3.5 w-3.5 text-slate-500" />
                    <span className="max-w-[110px] truncate">{user?.hoTen || 'Sinh viên'}</span>
                  </>
                )}
              </span>

              {/* Ô nhập tin nhắn */}
              <input
                type="text"
                value={inputText}
                onChange={handleInputChange}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder={
                  !connected
                    ? 'Đang kết nối lại máy chủ...'
                    : !isAdmin && studentTopic === 'bot'
                    ? 'Hỏi Trợ lý ảo AI (vd: Quy định tính điểm rèn luyện)...'
                    : 'Nhập nội dung tin nhắn phản hồi...'
                }
                disabled={!connected || sending}
                className="flex-1 px-4 py-2.5 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none disabled:bg-slate-50"
              />

              {/* Nút gửi */}
              <button
                type="submit"
                disabled={!connected || !inputText.trim() || sending}
                className="inline-flex items-center gap-1.5 bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700 transition disabled:opacity-40 shrink-0"
              >
                <span>{sending ? 'Đang gửi...' : 'Gửi'}</span>
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
};

export default ChatRoom;
