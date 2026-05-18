import {
  Complaint,
  STATUS_CONFIG,
  PRIORITY_CONFIG,
  formatDate,
} from "@/types/complaint";
import { IconClose, IconFile } from "@/utils/Icons";
import AdminOnly from "../auth/AdminOnly";
import {
  getFileUrl,
  isImageFile,
  isPdfFile,
  getFileName,
} from "@/utils/fileUtils";
import { getImageUrl } from "@/utils/imageUtils";
import { useState, useRef } from "react";
import { useAppDispatch } from "@/lib/redux/hooks";
import { updateComplaintStatus } from "@/lib/redux/slices/complaintSlice";
import { suspendUser } from "@/lib/redux/slices/authSlice";
import SuspendUserModal from "./SuspendUserModal";
interface Props {
  complaint: Complaint;
  onClose: () => void;
}

export default function ComplaintDetailModal({ complaint, onClose }: Props) {
  const sc = STATUS_CONFIG[complaint.status];
  const pc = PRIORITY_CONFIG[complaint.priority];
  const dispatch = useAppDispatch();

  const [showStatusModal, setShowStatusModal] = useState(false);
  const [status, setStatus] = useState(complaint.status);
  const [notes, setNotes] = useState(complaint.adminNotes || "");
  const [loading, setLoading] = useState(false);
  // For suspend the user
  const [showSuspendModal, setShowSuspendModal] = useState(false);
  const [suspending, setSuspending] = useState(false);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/88 backdrop-blur-md"
        onClick={onClose}
      />

      <div
        className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl border border-neutral-800 shadow-2xl"
        style={{ background: "#0e0e0e" }}
      >
        {/* Header */}
        <div
          className="sticky top-0 z-10 px-6 py-5 border-b border-neutral-800 flex items-start justify-between gap-4"
          style={{ background: "#0e0e0eee", backdropFilter: "blur(8px)" }}
        >
          <div className="flex-1 min-w-0">
            <p
              className="text-[10px] uppercase tracking-[0.25em] font-bold mb-1"
              style={{ color: "#C2902D" }}
            >
              Complaint #{complaint._id.slice(-6).toUpperCase()}
            </p>
            <h2
              className="text-base font-bold text-white leading-snug"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              {complaint.subject}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-neutral-500 hover:text-white transition-colors shrink-0"
            style={{ background: "rgba(255,255,255,0.05)" }}
          >
            <IconClose />
          </button>
        </div>
        <AdminOnly>
          <div className="flex gap-2 mt-4 px-6 ">
            <button
              onClick={() => setShowStatusModal(true)}
              className="flex-1 py-2.5 rounded-xl text-sm"
              style={{ background: "#C2902D", color: "#000" }}
            >
              Update Status
            </button>
            {(complaint.status === "Pending" ||
              complaint.status === "Under Review") && (
              <button
                onClick={() => setShowSuspendModal(true)}
                className="px-4 py-2.5 rounded-xl text-sm"
                style={{ background: "#ff3b3b", color: "#fff" }}
              >
                Suspend User
              </button>
            )}
          </div>
        </AdminOnly>
        <div className="px-6 py-5 space-y-5">
          {/* Status + Priority + Category */}
          <div className="flex flex-wrap gap-2">
            <span
              className="text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 border"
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
              className="text-xs font-bold px-3 py-1.5 rounded-full border"
              style={{
                background: `${pc.color}15`,
                color: pc.color,
                borderColor: `${pc.color}44`,
              }}
            >
              {complaint.priority} Priority
            </span>
            <span
              className="text-xs font-medium px-3 py-1.5 rounded-full border border-neutral-800 text-neutral-400"
              style={{ background: "#161616" }}
            >
              {complaint.category}
            </span>
          </div>
          <AdminOnly>
            {/* Filed By */}
            <div
              className="rounded-xl border border-neutral-800 p-4"
              style={{ background: "#141414" }}
            >
              <p className="text-[10px] uppercase tracking-widest text-neutral-600 mb-2 font-medium">
                Filed By
              </p>
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm"
                  style={{
                    background: "#C2902D18",
                    color: "#C2902D",
                    border: "1px solid #C2902D33",
                  }}
                >
                  {complaint.createdBy?.firstName?.[0]}{" "}
                  {complaint.createdBy?.lastName?.[0]}
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">
                    {complaint.createdBy?.firstName}
                    {complaint.createdBy?.lastName}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {complaint.createdByType}
                  </p>
                </div>
              </div>
            </div>
          </AdminOnly>
          {/* Filed Against */}
          <div
            className="rounded-xl border border-neutral-800 p-4"
            style={{ background: "#141414" }}
          >
            <p className="text-[10px] uppercase tracking-widest text-neutral-600 mb-2 font-medium">
              Filed Against
            </p>
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm"
                style={{
                  background: "#C2902D18",
                  color: "#C2902D",
                  border: "1px solid #C2902D33",
                }}
              >
                {complaint.againstUser?.firstName?.[0]}{" "}
                {complaint.againstUser.lastName?.[0]}
              </div>
              <div>
                <p className="text-white font-semibold text-sm">
                  {complaint.againstUser?.firstName}{" "}
                  {complaint.againstUser?.lastName}
                </p>
                <p className="text-xs text-neutral-500">
                  {complaint.againstUserType}
                </p>
              </div>
            </div>
          </div>
          {/* Description */}
          <div>
            <p className="text-[10px] uppercase tracking-widest text-neutral-600 mb-2 font-medium">
              Description
            </p>
            <p className="text-sm text-neutral-400 leading-relaxed">
              {complaint.description}
            </p>
          </div>
          {/* Evidence Files */}
          {/* {complaint.evidenceFiles.length > 0 && (
            <div>
              <p className="text-[10px] uppercase tracking-widest text-neutral-600 mb-2 font-medium">
                Evidence ({complaint.evidenceFiles.length} files)
              </p>
              <div className="space-y-1.5">
                {complaint.evidenceFiles.map((f) => (
                  <div
                    key={f}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-lg border border-neutral-800 text-xs text-neutral-400"
                    style={{ background: "#141414" }}
                  >
                    <IconFile /> {f}
                  </div>
                ))}
              </div>
            </div>
          )} */}
          {complaint.evidenceFiles.length > 0 && (
            <div>
              <p className="text-[10px] uppercase tracking-widest text-neutral-600 mb-2 font-medium">
                Evidence ({complaint.evidenceFiles.length} files)
              </p>

              <div className="space-y-2">
                {complaint.evidenceFiles.map((file, index) => {
                  const url = getFileUrl(file);

                  return (
                    <div
                      key={index}
                      className="rounded-xl border border-neutral-800 p-3"
                      style={{ background: "#141414" }}
                    >
                      {/* IMAGE */}
                      {isImageFile(file) ? (
                        <>
                          <img
                            src={url}
                            alt="Evidence"
                            className="w-full h-48 object-cover rounded-lg mb-3"
                          />

                          <div className="flex gap-2">
                            <a
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-2 rounded-lg text-xs font-bold"
                              style={{ background: "#C2902D", color: "#000" }}
                            >
                              View
                            </a>
                          </div>
                        </>
                      ) : (
                        <>
                          {/* FILES */}
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2 text-sm text-white">
                              <IconFile />
                              {getFileName(file)}
                            </div>

                            <div className="flex gap-2">
                              {isPdfFile(file) && (
                                <a
                                  href={url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-3 py-2 rounded-lg text-xs font-bold"
                                  style={{
                                    background: "#C2902D",
                                    color: "#000",
                                  }}
                                >
                                  View
                                </a>
                              )}
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {/* Dates */}
          <div className="grid grid-cols-2 gap-3">
            <div
              className="rounded-xl border border-neutral-800 p-3"
              style={{ background: "#141414" }}
            >
              <p className="text-[10px] text-neutral-600 uppercase tracking-widest mb-1">
                Filed On
              </p>
              <p className="text-white text-sm font-medium">
                {formatDate(complaint.createdAt)}
              </p>
            </div>
            {complaint.resolvedAt && (
              <div
                className="rounded-xl border border-neutral-800 p-3"
                style={{ background: "#141414" }}
              >
                <p className="text-[10px] text-neutral-600 uppercase tracking-widest mb-1">
                  Resolved On
                </p>
                <p className="text-white text-sm font-medium">
                  {formatDate(complaint.resolvedAt)}
                </p>
              </div>
            )}
          </div>
          {/* Notes */}
          <AdminOnly>
            {complaint.adminNotes && (
              <div className="rounded-xl p-4 border border-green-700 bg-green-900/10">
                <p className="text-xs text-green-400 mb-1">Resolution Notes</p>
                <p className="text-white text-sm">{complaint.adminNotes}</p>
              </div>
            )}
          </AdminOnly>
        </div>
      </div>
      {showStatusModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/80"
            onClick={() => setShowStatusModal(false)}
          />

          <div className="relative z-10 w-full max-w-md rounded-2xl border border-neutral-800 bg-[#0e0e0e] p-6 space-y-4">
            <h3 className="text-white text-lg font-bold">
              Update Complaint Status
            </h3>

            {/* STATUS SELECT */}
            <select
              value={status}
              onChange={(e) =>
                setStatus(
                  e.target.value as
                    | "Pending"
                    | "Under Review"
                    | "Resolved"
                    | "Rejected"
                    | "Closed",
                )
              }
              className="w-full px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-700 text-white"
            >
              <option value="Pending">Pending</option>
              <option value="Under Review">Under Review</option>
              <option value="Resolved">Resolved</option>
              <option value="Rejected">Rejected</option>
              <option value="Closed">Closed</option>
            </select>

            {/* NOTES */}
            {status === "Resolved" && (
              <textarea
                rows={4}
                placeholder="Write admin notes..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-700 text-white"
              />
            )}

            <div className="flex gap-3">
              <button
                onClick={() => setShowStatusModal(false)}
                className="flex-1 py-3 rounded-xl border border-neutral-700 text-white"
              >
                Cancel
              </button>

              <button
                disabled={
                  loading ||
                  ((status === "Resolved" || status === "Rejected") &&
                    !notes.trim())
                }
                onClick={async () => {
                  setLoading(true);

                  await dispatch(
                    updateComplaintStatus({
                      complaintId: complaint._id,
                      status,
                      adminNotes: notes,
                    }),
                  );

                  setLoading(false);
                  setShowStatusModal(false);
                  onClose();
                }}
                className="flex-1 py-3 rounded-xl font-bold"
                style={{
                  background: "#C2902D",
                  color: "#000",
                }}
              >
                {loading ? "Saving..." : "Update"}
              </button>
            </div>
          </div>
        </div>
      )}
      <SuspendUserModal
        open={showSuspendModal}
        loading={suspending}
        onClose={() => setShowSuspendModal(false)}
        onSubmit={async ({ days, reason }) => {
          try {
            setSuspending(true);

            await dispatch(
              suspendUser({
                role: complaint.againstUserType.toLowerCase() as
                  | "lawyer"
                  | "client",
                id: complaint.againstUser._id,
                days,
                reason,
              }),
            ).unwrap();

            setShowSuspendModal(false);
          } finally {
            setSuspending(false);
          }
        }}
      />
    </div>
  );
}
