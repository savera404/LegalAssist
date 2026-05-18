"use client";
import { getImageUrl } from "@/utils/imageUtils";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import { mapConsultationForSidebar } from "@/utils/mapConsultationForSidebar";
import { setActiveChat } from "@/lib/redux/slices/chatSlice";
import { setSelectedConsultation } from "@/lib/redux/slices/consultationSlice";

const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; dot: string }
> = {
  active: { label: "Active", color: "#22c55e", dot: "#22c55e" },
  pending: { label: "Pending", color: "#C2902D", dot: "#C2902D" },
  completed: { label: "Completed", color: "#6b7280", dot: "#6b7280" },
  auto_closed: { label: "Auto Closed", color: "#9ca3af", dot: "#9ca3af" },
  rejected: { label: "Rejected", color: "#ef4444", dot: "#ef4444" },
};

function Avatar({ initials, status }: { initials: string; status?: string }) {
  const isOnline = status === "active";

  return (
    <div className="relative flex-shrink-0">
      <div className="w-[44px] h-[44px] rounded-full bg-gradient-to-br from-[#C2902D] to-[#7a5518] flex items-center justify-center font-bold text-[15px] text-white border-2 border-[rgba(194,144,45,0.3)]">
        {initials}
      </div>

      {/* <span
        className={`absolute bottom-[1px] right-[1px] w-[11px] h-[11px] rounded-full border-2 border-[#0f0e0c] ${
          isOnline ? "bg-green-500" : "bg-gray-700"
        }`}
      /> */}
    </div>
  );
}

export default function ConsultationSidebar() {
  // const selectedId = "7876"
  const dispatch = useAppDispatch();
  const selectedConsultationId = useAppSelector(
    (state) => state.chat.selectedConsultationId,
  );
  // console.log("Selected consultationID for chat: ", selectedConsultationId)

  const selectChat = async (consultation: any) => {
    if (consultation._id !== selectedConsultationId) {
      await dispatch(
        setActiveChat({
          consultationId: consultation._id,
          chatRoomId: consultation.chatRoomId,
        }),
      );
      await dispatch(setSelectedConsultation(consultation));
    }
  };

  let { consultations } = useAppSelector((state) => state.consultations);

  consultations = consultations.filter((c) =>
    ["active", "completed"].includes(c.status),
  );
  const mappedConsultations = consultations.map((c) => ({
    ...mapConsultationForSidebar(c),
    original: c,
  }));

  return (
    <div className="w-[300px] min-w-[300px] fixed top-0 left-0 mt-16 flex flex-col h-screen bg-[#0d0c09] border-r border-[rgba(194,144,45,0.12)] flex-shrink-0">
      {/* Header */}
      <div className="px-5 pt-5 pb-4 border-b border-[rgba(194,144,45,0.1)] bg-[#0f0e0c] flex-shrink-0">
        <div className="flex items-center gap-[10px] mb-1">
          {/* <span className="text-[18px]">⚖️</span> */}
          <span className="text-[18px] font-bold text-[#C2902D]">
            Consultations
          </span>
        </div>
      </div>

      {/* Scrollable list */}
      <div className="flex-1 overflow-y-auto mb-8">
        {mappedConsultations.map((c) => {
          const isSelected = c.id === selectedConsultationId;
          const status =
            STATUS_CONFIG[c.status ?? "active"] ?? STATUS_CONFIG.active;
          // const lastMsg = "This is last message";

          return (
            <div
              key={c.id}
              onClick={() => selectChat(c.original)}
              className={`flex items-start gap-3 px-4 py-[14px] cursor-pointer border-b border-[rgba(255,255,255,0.04)] relative transition-all
              ${
                isSelected
                  ? "border-l-[3px] border-[#C2902D] bg-[rgba(194,144,45,0.08)]"
                  : "border-l-[3px] border-transparent hover:bg-[rgba(194,144,45,0.04)]"
              }`}
            >
              {c.participant.profilePic ? (
                <img
                  src={getImageUrl(c.participant.profilePic)}
                  alt="Profile"
                  className="w-14 h-14 rounded-full border-2 border-white object-cover"
                />
              ) : (
                <Avatar
                  initials={c.participant?.initials ?? "?"}
                  status={c.status}
                />
              )}

              <div className="flex-1 min-w-0">
                {/* Name + status */}
                <div className="flex items-center justify-between gap-1 mb-[2px]">
                  <span
                    className={`font-semibold text-[13px] truncate max-w-[130px] ${
                      isSelected ? "text-[#e8d5b0]" : "text-[#c9b896]"
                    }`}
                  >
                    {c.participant?.name ?? "Unknown"}
                  </span>

                  <span
                    className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.05em] rounded-full px-[7px] py-[2px] whitespace-nowrap"
                    style={{
                      color: status.color,
                      background: `${status.color}15`,
                      border: `1px solid ${status.color}33`,
                    }}
                  >
                    <span
                      className="w-[4px] h-[4px] rounded-full inline-block"
                      style={{
                        background: status.dot,
                        animation:
                          c.status === "active"
                            ? "pulse 1.8s infinite"
                            : "none",
                      }}
                    />
                    {status.label}
                  </span>
                </div>

                {/* Subject */}
                <p className="text-[12px] text-[#C2902D] font-medium truncate mb-[3px]">
                  {c.subject}
                </p>

                {/* Last message */}
                {/* {lastMsg && (
                  <p className="text-[11px] text-gray-500 truncate m-0">
                    {lastMsg}
                  </p>
                )} */}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom strip */}
      <div className="px-4 py-3 border-t border-[rgba(194,144,45,0.08)] bg-[#0f0e0c] flex-shrink-0">
        <p className="text-[9px] text-gray-500/50 uppercase tracking-[0.06em] text-center m-0">
          🔒 End-to-end encrypted
        </p>
      </div>
    </div>
  );
}
