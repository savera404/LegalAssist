"use client";

import { Consultation } from "@/types/consultation";
import { socket } from "@/lib/socket";
import { useCall } from "@/lib/redux/CallProvider";
import { Video, CheckCircle } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import { blockChatRoom, unblockChatRoom, updatePaymentStatus, setChatRoomBlocked, setChatRoomUnBlocked } from "@/lib/redux/slices/chatSlice";
import { completeConsultation } from "@/lib/redux/slices/consultationSlice";
import { useState, useEffect } from "react";
import { IconPlus } from "@/utils/Icons";
import NewComplaintModal from "../complaint/NewComplaintModal";
import api from "@/api/axios";

interface Props {
  consultation: Consultation;
  currentUserId: string;
}

const STATUS_COLOR: Record<string, string> = {
  active: "#22c55e",
  pending: "#C2902D",
  completed: "#6b7280",
  auto_closed: "#9ca3af",
  rejected: "#ef4444",
};

const STATUS_LABEL: Record<string, string> = {
  active: "Active",
  pending: "Awaiting Approval",
  completed: "Completed",
  auto_closed: "Auto Closed",
  rejected: "Rejected",
};

export default function ChatHeader({ consultation, currentUserId }: Props) {
  const dispatch = useAppDispatch();
  const { selectedChatRoomId, chatRoom } = useAppSelector((state) => state.chat);
  const isBlocked = chatRoom?.isBlocked ?? false;
  const { setCall } = useCall();
  const { lawyerId, clientId, subject, status } = consultation;
  
  const isLawyer = currentUserId === (typeof lawyerId === "object" ? lawyerId._id : lawyerId);
  const otherParty = isLawyer
    ? typeof clientId === "object" ? clientId : null
    : typeof lawyerId === "object" ? lawyerId : null;
    
  const name = otherParty ? `${otherParty.firstName} ${otherParty.lastName}` : "Unknown";
  const initials = otherParty ? `${otherParty.firstName[0]}${otherParty.lastName[0]}`.toUpperCase() : "?";
  const color = STATUS_COLOR[status ?? "active"] ?? "#6b7280";
  const label = STATUS_LABEL[status ?? "active"] ?? status;
  const isActive = status === "active";
  const { user } = useAppSelector((state) => state.auth);
  const otherPartyRole = isLawyer ? "Client" : "Lawyer";

  const [showComplaintModal, setShowComplaintModal] = useState(false);

  // --- Payment Logic ---
  const isPaid = consultation.paymentStatus === "paid";

  useEffect(() => {
    if (!socket) return;

    // Listen for the "payment_success" event from backend webhook
    const handlePaymentSuccess = (data: { consultationId: string; paymentStatus: string }) => {
      if (data.consultationId === consultation._id) {
        console.log("Update payment status called")
        dispatch(updatePaymentStatus({
          paymentStatus: data.paymentStatus,
          paymentRequired: false,
        }));
      }
    };

    socket.on("payment_success", handlePaymentSuccess);

    // Real-time block/unblock listeners
    const handleChatBlocked = (data: { isBlocked: boolean; blockedBy: string; blockReason: string }) => {
      dispatch(setChatRoomBlocked({ blockedBy: data.blockedBy, blockReason: data.blockReason }));
    };

    const handleChatUnBlocked = () => {
      dispatch(setChatRoomUnBlocked({}));
    };

    socket.on("chatBlocked", handleChatBlocked);
    socket.on("chatUnBlocked", handleChatUnBlocked);

    return () => {
      socket.off("payment_success", handlePaymentSuccess);
      socket.off("chatBlocked", handleChatBlocked);
      socket.off("chatUnBlocked", handleChatUnBlocked);
    };
  }, [socket, consultation._id, dispatch]);

  const handleBlock = () => {
    if (!selectedChatRoomId) return;
    const confirmBlock = window.confirm("Are you sure you want to block this client?");
    if (!confirmBlock) return;
    dispatch(blockChatRoom({ chatRoomId: selectedChatRoomId, reason: "Abusive behavior" }));
  };

  const handleUnBlock = () => {
    if (!selectedChatRoomId) return;
    const confirmUnBlock = window.confirm("Are you sure you want to unblock this client?");
    if (!confirmUnBlock) return;
    dispatch(unblockChatRoom({ chatRoomId: selectedChatRoomId }));
  };

  const handleCall = () => {
    if (!consultation) return;
    const otherUserIdObj = isLawyer ? consultation.clientId : consultation.lawyerId;
    const otherUserId = typeof otherUserIdObj === "object" ? otherUserIdObj._id : otherUserIdObj;

    socket.emit("call-user", {
      toUserId: otherUserId,
      fromUserId: currentUserId,
      roomId: consultation._id,
      fromName: user ? user.name : "Unknown",
    });

    setCall({
      type: "calling",
      to: otherUserId,
      from: null,
      roomId: consultation._id,
      isCaller: true,
      fromName: null,
      toName: name,
    });
  };

  const handleComplete = () => {
    if (!consultation) return;
    const confirmComplete = window.confirm("Are you sure you want to mark this consultation as completed?");
    if (!confirmComplete) return;
    dispatch(completeConsultation(consultation._id));
  };

  return (
    <div className="flex items-center gap-[14px] px-6 py-[14px] bg-gradient-to-b from-[#111009] to-[#0d0c09] border-b border-[rgba(194,144,45,0.12)] flex-shrink-0">
      {/* Avatar */}
      <div className="relative flex-shrink-0">
        <div className="w-[46px] h-[46px] rounded-full bg-gradient-to-br from-[#C2902D] to-[#7a5518] flex items-center justify-center text-[16px] font-bold text-white border-2 border-[rgba(194,144,45,0.35)] shadow-[0_0_0_3px_rgba(194,144,45,0.1)]">
          {initials}
        </div>
        <span className="absolute bottom-[1px] right-[1px] w-[12px] h-[12px] rounded-full border-2 border-[#0d0c09]" style={{ background: isActive ? "#22c55e" : "#374151" }} />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-[10px] flex-wrap">
          <h3 className="text-[16px] font-bold text-[#e8d5b0] m-0">{name}</h3>
          <span className="inline-flex items-center gap-[5px] text-[10px] font-bold uppercase tracking-[0.05em] rounded-full px-[9px] py-[2px]" style={{ color, background: `${color}15`, border: `1px solid ${color}30` }}>
            <span className="w-[5px] h-[5px] rounded-full inline-block" style={{ background: color, animation: isActive ? "pulse 1.8s infinite" : "none" }} />
            {label}
          </span>
        </div>
        <div className="flex items-center gap-[6px] mt-[3px]">
          <span className="text-[11px] text-[#8B7355]">📋</span>
          <p className="text-[12px] text-[#8B7355] m-0 truncate">
            <span className="text-[#C2902D] font-semibold">Subject: </span>
            {subject}
          </p>
        </div>
      </div>

      {/* Right actions */}
      <div className="flex gap-3 flex-shrink-0 items-center">
        {/* PAYMENT BADGE / BUTTON */}
        

        {isPaid && status !== "completed" && (
          <button onClick={handleCall} title="Video Call">
            <Video className="text-primary hover:scale-110 transition-transform" />
          </button>
        )}

        {isLawyer && status !== "completed" && (
          <button
            onClick={handleComplete}
            className="px-3 py-1 text-xs rounded-md bg-[rgba(194,144,45,0.15)] text-[#C2902D] hover:bg-[rgba(194,144,45,0.3)] font-bold transition-all"
          >
            Mark as Completed
          </button>
        )}

        {isLawyer && (
          <button
            onClick={isBlocked ? handleUnBlock : handleBlock}
            className={`px-3 py-1 text-xs rounded-md border ${
              isBlocked
                ? "border-green-500 text-green-400"
                : "border-red-500 text-red-400"
            }`}
          >
            {isBlocked ? "Unblock" : "Block"}
          </button>
        )}

        <button
          onClick={() => setShowComplaintModal(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-xs transition-all active:scale-95 hover:brightness-110"
          style={{ background: "#C2902D", color: "#000" }}
        >
          <IconPlus /> File a Complaint
        </button>
      </div>

      {showComplaintModal && (
        <NewComplaintModal
          againstUserType={otherPartyRole}
          againstUserName={name}
          againstUserId={otherParty ? (typeof otherParty._id === "string" ? otherParty._id : null) : null}
          onClose={() => setShowComplaintModal(false)}
        />
      )}
    </div>
  );
}
