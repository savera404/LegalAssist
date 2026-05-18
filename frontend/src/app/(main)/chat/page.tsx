
"use client";

import { useState, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import { getLawyerConsultations, getMyConsultations } from "@/lib/redux/slices/consultationSlice";
import ConsultationSidebar from "@/components/chat/ConsultationSidebar";
import ChatWindow from "@/components/chat/ChatWindow";

export default function ChatPage() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const { consultations } = useAppSelector((state) => state.consultations);
  const { selectedConsultationId, messages } = useAppSelector((state) => state.chat);

  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedConsultation = consultations.find((c) => c._id === selectedConsultationId) ?? null;
  const filteredMessages = messages.filter((m) => m.consultationId === selectedConsultationId);

  useEffect(() => {
    if (!user) return;

    if (user.role === "lawyer") {
      dispatch(getLawyerConsultations());
    } else {
      dispatch(getMyConsultations());
    }
  }, [user, dispatch]);

  return (
    <div
      className="flex h-screen w-full overflow-hidden"
      style={{ background: "#0a0a08", fontFamily: "'DM Sans', sans-serif" }}
    >
      {/* Fixed Sidebar */}
      <ConsultationSidebar />

      {/* Chat Window fills the rest */}
      {selectedConsultation ? (
        <ChatWindow />
      ) : (
        <div
          className="flex-1 flex flex-col items-center justify-center gap-4"
          style={{ color: "#8B7355" }}
        >
          <span style={{ fontSize: 48, opacity: 0.4 }}>💬</span>
          <p style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, opacity: 0.5, color: "#e8d5b0" }}>
            Select a consultation
          </p>
        </div>
      )}
    </div>
  );
}