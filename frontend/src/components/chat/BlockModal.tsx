"use client";

import { useState } from "react";
import { ShieldAlert, X } from "lucide-react";

interface Props {
  clientName: string;
  onConfirm: (reason: string) => void;
  onClose: () => void;
}

export default function BlockModal({ clientName, onConfirm, onClose }: Props) {
  const [reason, setReason] = useState("Abusive behavior");

  const handleConfirm = () => {
    if (!reason.trim()) return;
    onConfirm(reason.trim());
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(6px)" }}
    >
      <div className="w-full max-w-md bg-[#111009] border border-[rgba(194,144,45,0.2)] rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[rgba(194,144,45,0.1)]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-red-500/10 flex items-center justify-center">
              <ShieldAlert size={18} className="text-red-400" />
            </div>
            <h2 className="text-[15px] font-bold text-[#e8d5b0]">Block Client</h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#8B7355] hover:text-[#e8d5b0] hover:bg-white/5 transition-all"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5">
          <p className="text-sm text-[#8B7355] mb-5 leading-relaxed">
            You are about to block{" "}
            <span className="text-[#C2902D] font-semibold">{clientName}</span>.
            They will no longer be able to send messages in this consultation.
          </p>

          <div className="mb-1">
            <label className="text-xs font-bold text-[#8B7355] uppercase tracking-wider">
              Reason
            </label>
          </div>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Enter reason for blocking..."
            rows={3}
            className="w-full mt-2 bg-black/30 border border-[rgba(194,144,45,0.2)] rounded-xl px-4 py-3 text-sm text-[#e8d5b0] placeholder-[#8B7355] outline-none focus:border-[rgba(194,144,45,0.5)] transition-colors resize-none"
          />
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-6 pb-5">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl text-sm font-semibold text-[#8B7355] border border-[rgba(194,144,45,0.15)] hover:bg-white/5 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={!reason.trim()}
            className="flex-1 py-3 rounded-xl text-sm font-bold bg-red-500/90 hover:bg-red-500 text-white transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Block Client
          </button>
        </div>
      </div>
    </div>
  );
}
