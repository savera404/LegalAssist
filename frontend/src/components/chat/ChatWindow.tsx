"use client";

import { useEffect, useRef } from "react";
import { socket } from "@/lib/socket"; // ✅ use global socket
import api from "@/api/axios";


import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import {
  fetchMessages,
  sendMessage,
  addMessageRealtime,
  fetchChatRoom,
  setChatRoomBlocked,
  setChatRoomUnBlocked,
  editMessageRealtime,
  deleteMessageRealtime
} from "@/lib/redux/slices/chatSlice";
import { incrementClientMessageCount, moveConsultationToTop } from "@/lib/redux/slices/consultationSlice";

import MessageList from "./MessageList";
import MessageInput from "./MessageInput";
import ChatHeader from "./ChatHeader";

export default function ChatWindow() {
  const dispatch = useAppDispatch();
  const messageListRef = useRef<HTMLDivElement>(null);
  const processedMessages = useRef<Set<string>>(new Set());

  const {
    selectedConsultationId,
    selectedChatRoomId, // ✅ important
    messages,
    loading,
  } = useAppSelector((state) => state.chat);

  
  useEffect(() => {
    if (selectedChatRoomId) {
      dispatch(fetchChatRoom(selectedChatRoomId));
    }
  }, [selectedChatRoomId]);

  const { selectedConsultation } = useAppSelector((state) => state.consultations);

  const user = useAppSelector((state) => state.auth.user);

  // ✅ Fetch messages (API)
  useEffect(() => {
    if (selectedConsultationId) {
      dispatch(fetchMessages(selectedConsultationId));
    }
  }, [selectedConsultationId, dispatch]);

  // ✅ Join room when chat changes
  useEffect(() => {
    if (!selectedChatRoomId) return;

    socket.emit("joinRoom", selectedChatRoomId);
    const handleBlocked = (data: any) => {
      console.log("BLOCK EVENT:", data);
      if (data.chatRoomId !== selectedChatRoomId) return;

      dispatch(setChatRoomBlocked(data));
    };

    const handleUnBlocked = (data: any) => {
      console.log("UnBLOCK EVENT:", data);
      if (data.chatRoomId !== selectedChatRoomId) return;

      dispatch(setChatRoomUnBlocked(data));
    };

    socket.on("chatUnBlocked", handleUnBlocked);
    socket.on("chatBlocked", handleBlocked);


    return () => {
      socket.off("chatBlocked", handleBlocked);
      
      socket.off("chatUnBlocked", handleUnBlocked);
      socket.emit("leaveRoom", selectedChatRoomId); // optional but clean
    };
  }, [selectedChatRoomId]);

  // ✅ Listen for real-time messages
  useEffect(() => {
    const handleMessage = (message: any) => {
      dispatch(addMessageRealtime(message));
      dispatch(moveConsultationToTop(message.consultationId));

      if (selectedConsultation && !processedMessages.current.has(message._id)) {
        processedMessages.current.add(message._id);
        const clientId = typeof selectedConsultation.clientId === "object" ? selectedConsultation.clientId._id : selectedConsultation.clientId;
        const senderId = message.sender?._id || message.senderId;
        
        if (senderId === clientId) {
          dispatch(incrementClientMessageCount(message.consultationId));
        }
      }
    };
    console.log("Message")

    const handleEdited = (data: any) => {
      dispatch(editMessageRealtime(data));
    };

    const handleDeleted = (data: any) => {
      dispatch(deleteMessageRealtime(data));
    };

    socket.on("receiveMessage", handleMessage);
    socket.on("messageEdited", handleEdited);
    socket.on("messageDeleted", handleDeleted);

    return () => {
      socket.off("receiveMessage", handleMessage);
      socket.off("messageEdited", handleEdited);
      socket.off("messageDeleted", handleDeleted);
    };
  }, [dispatch, selectedConsultation]);

  // ✅ Auto scroll
  useEffect(() => {
    messageListRef.current?.scrollTo({
      top: messageListRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  // ✅ Send message
  const handleSend = (text: string, file?: File) => {
    if (!selectedConsultationId || !selectedChatRoomId) return;

    // 1️⃣ Save to DB
    dispatch(
      sendMessage({
        consultationId: selectedConsultationId,
        text,
        file,
      })
    );
    dispatch(moveConsultationToTop(selectedConsultationId));

  };

  const startPayment = async () => {
    if (!selectedConsultation) return;
    try {
      console.log("Payment initiated");
      const response = await api.post("/payments/create-session", {
        consultationId: selectedConsultation._id
      });
      if (response.data.checkoutUrl) {
        window.location.href = response.data.checkoutUrl;
      }
    } catch (error: any) {
      alert(error.response?.data?.message || "Payment initiation failed");
    }
  };

  // ❌ No chat selected
  if (!selectedConsultationId) {
    return (
      <div className="flex-1 flex items-center justify-center">
        Select a chat
      </div>
    );
  }

  // ⏳ Loading
  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        Loading...
      </div>
    );
  }

  const isClient = user && selectedConsultation ? user.id === (typeof selectedConsultation.clientId === "object" ? selectedConsultation.clientId._id : selectedConsultation.clientId) : false;
  const isLimitReached = selectedConsultation ? (selectedConsultation.messageCount ?? 0) >= (selectedConsultation.freeMessageLimit ?? 10) : false;
  const isCompleted = selectedConsultation?.status === "completed";
  const isInputDisabled = isCompleted || (isClient && selectedConsultation?.paymentStatus !== "paid" && isLimitReached);
  const inputPlaceholder = isCompleted 
    ? "This consultation has been completed." 
    : (isInputDisabled ? "Message limit reached. Please pay to unlock." : "Type your message… (Enter to send)");

  return (
    <div className="flex-1 flex flex-col ml-[300px] mt-16">
      {selectedConsultation && <ChatHeader consultation={selectedConsultation} currentUserId={user?.id || ''} />}
      
      {/* Completed Banner */}
      {isCompleted && (
        <div className="bg-[#111009] border-b border-[rgba(194,144,45,0.15)] px-6 py-[6px] flex items-center justify-center shadow-sm relative">
          <span className="text-gray-400 font-semibold tracking-wider uppercase text-[11px]">
            Consultation Completed - Messages are Read-Only
          </span>
        </div>
      )}

      {/* Free Messages Banner */}
      {!isCompleted && isClient && selectedConsultation?.paymentStatus !== "paid" && (
        <div className="bg-[#111009] border-b border-[rgba(194,144,45,0.15)] px-6 py-[6px] flex items-center justify-center gap-4 text-sm z-10 shadow-sm relative">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[rgba(194,144,45,0.05)] to-transparent pointer-events-none" />
          <span className="text-[#e8d5b0] relative">
            Free messages remaining: <strong className="text-[#C2902D] ml-1">{Math.max(0, (selectedConsultation?.freeMessageLimit ?? 10) - (selectedConsultation?.messageCount ?? 0))}</strong>
          </span>
          <span className="text-[rgba(194,144,45,0.5)] text-[11px] font-bold uppercase tracking-wider relative">
            |
          </span>
          <button
            onClick={startPayment}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-1.5 rounded-md text-xs font-bold transition-all active:scale-95 shadow-lg shadow-green-900/20 relative cursor-pointer"
          >
            Pay Rs. 2000 to unlock chat
          </button>
        </div>
      )}

      {/* Messages */}
      <div ref={messageListRef} className="flex-1 overflow-y-auto px-4 py-2">
        {user && (
          <MessageList Messages={messages} currentUserId={user.id} />
        )}
      </div>

      {/* Input */}
      <MessageInput 
        onSend={handleSend} 
        disabled={isInputDisabled}
        placeholder={inputPlaceholder}
      />
    </div>
  );
}