import { Complaint, STATUS_CONFIG, PRIORITY_CONFIG, formatDate } from "@/types/complaint";
import { IconChevron } from "@/utils/Icons";

interface Props {
  complaint: Complaint;
  onClick: () => void;
}

import AdminOnly from "@/components/auth/AdminOnly";

export default function ComplaintCard({ complaint, onClick }: Props) {
  const sc = STATUS_CONFIG[complaint.status];
  const pc = PRIORITY_CONFIG[complaint.priority];

  return (
    <div
      onClick={onClick}
      className="group relative cursor-pointer rounded-2xl border border-neutral-800/80 hover:border-[#C2902D]/40 transition-all duration-200 overflow-hidden p-5 flex flex-col gap-3"
      style={{ background: "#111" }}
    >
      {/* Top hover gold line */}
      <div
        className="absolute top-0 left-0 right-0 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background:
            "linear-gradient(90deg, transparent, #C2902D, transparent)",
        }}
      />

      {/* Top row — subject + priority */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3
            className="text-white font-bold text-sm leading-snug line-clamp-1 mb-1"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            {complaint.subject}
          </h3>
          <p className="text-xs text-neutral-500 line-clamp-1">
            {complaint.description}
          </p>
        </div>
        {/* Priority indicator */}
        <div className="flex items-center gap-1.5 shrink-0 mt-0.5">
          <span
            className="w-2 h-2 rounded-full"
            style={{ background: pc.color }}
          />
          <span className="text-[10px] font-bold" style={{ color: pc.color }}>
            {complaint.priority}
          </span>
        </div>
      </div>

      {/* Status + Category badges */}
      <div className="flex flex-wrap gap-1.5">
        <span
          className="text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 border"
          style={{
            background: sc.bg,
            color: sc.color,
            borderColor: sc.border,
          }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: sc.dot }}
          />
          {complaint.status}
        </span>
        <span
          className="text-[10px] font-medium px-2.5 py-1 rounded-full border border-neutral-800 text-neutral-500"
          style={{ background: "#161616" }}
        >
          {complaint.category}
        </span>
      </div>

      {/* Footer — opponent + date */}
      <div className="flex items-center justify-between pt-2 border-t border-neutral-900">
        <div className="flex items-center gap-1.5">
          <AdminOnly>
            <div
              className="rounded-md flex items-center justify-center text-[9px] font-bold"
              style={{ background: "#C2902D18", color: "#C2902D" }}
            >
              {complaint.createdBy?.firstName}{" "}
              {complaint.createdBy?.lastName}{" "}
            </div>
          </AdminOnly>
          <span className="text-xs text-neutral-600">
            filed against{" "}
            <span style={{ background: "#C2902D18", color: "#C2902D" }}>
              {complaint.againstUser.firstName} {complaint.againstUser.lastName}
            </span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-neutral-700">
            {formatDate(complaint.createdAt)}
          </span>
          <span
            className="text-[10px] font-semibold flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ color: "#C2902D" }}
          >
            View <IconChevron />
          </span>
        </div>
      </div>
    </div>
  );
}
