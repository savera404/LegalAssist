// components/modals/SuspendUserModal.tsx

"use client";

import { useRef } from "react";

interface Props {
  open: boolean;
  loading?: boolean;
  onClose: () => void;
  onSubmit: (data: { days?: number; reason: string }) => Promise<void> | void;
}

export default function SuspendUserModal({
  open,
  loading = false,
  onClose,
  onSubmit,
}: Props) {
  const daysRef = useRef<HTMLInputElement | null>(null);
  const reasonRef = useRef<HTMLTextAreaElement | null>(null);

  if (!open) return null;

  const handleSubmit = async () => {
    const days = daysRef.current?.value;
    const reason = reasonRef.current?.value?.trim() || "";

    await onSubmit({
      days: days ? Number(days) : undefined,
      reason,
    });

    if (daysRef.current) daysRef.current.value = "";
    if (reasonRef.current) reasonRef.current.value = "";
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />

      {/* Modal */}
      <div
        className="relative z-10 w-full max-w-md rounded-2xl border border-neutral-800 p-5"
        style={{ background: "#141414" }}
      >
        <h2 className="text-white text-lg font-bold mb-4">Suspend User</h2>

        {/* Days */}
        <input
          ref={daysRef}
          type="number"
          min="1"
          placeholder="Days (optional)"
          className="w-full mb-3 px-3 py-2 rounded-lg bg-neutral-900 text-white border border-neutral-800 outline-none"
        />

        {/* Reason */}
        <textarea
          ref={reasonRef}
          rows={4}
          placeholder="Reason for suspension"
          className="w-full mb-4 px-3 py-2 rounded-lg bg-neutral-900 text-white border border-neutral-800 outline-none resize-none"
        />

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 py-2 rounded-lg bg-gray-700 text-white"
          >
            Cancel
          </button>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex-1 py-2 rounded-lg bg-red-600 text-white font-semibold"
          >
            {loading ? "Suspending..." : "Suspend"}
          </button>
        </div>
      </div>
    </div>
  );
}
