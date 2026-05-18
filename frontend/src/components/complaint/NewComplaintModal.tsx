

"use client";

import { useState, useRef } from "react";
import { useAppDispatch } from "@/lib/redux/hooks";
import {
  ComplaintCategory,
  ComplaintPriority,
  CATEGORIES,
  PRIORITY_CONFIG,
} from "@/types/complaint";
import {
  IconClose,
  IconChevron,
  IconUpload,
  IconFile,
  IconAlert,
} from "@/utils/Icons";
import { createComplaint } from "@/lib/redux/slices/complaintSlice";

interface Props {
  againstUserType: "Lawyer" | "Client";
  againstUserName: string;
  againstUserId?: string | null;
  onClose: () => void;
}

export default function NewComplaintModal({
  // userRole,
  againstUserType,
  againstUserName,
  againstUserId,

  onClose,
}: Props) {
  const dispatch = useAppDispatch();
  console.log("NewComplaintModal props:", { againstUserType, againstUserName, againstUserId });
  const [form, setForm] = useState<{
    subject: string;
    category: ComplaintCategory | undefined;
    description: string;
    againstUserType: "Lawyer" | "Client" | undefined;
    againstUserName: string;
    priority: ComplaintPriority;
  }>({
    subject: "",
    category: undefined,
    description: "",
    againstUserType: againstUserType,
    againstUserName: againstUserName,
    priority: "Medium",
  });
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);

  const handleSubmit = async () => {
    try {
      setSubmitting(true);

      const formData = new FormData();

      // ── TEXT FIELDS ─────────────────────────────
      formData.append("subject", form.subject);
      formData.append("category", form.category || "Other");
      formData.append("description", form.description);
      formData.append("againstUserType", form.againstUserType || "");
      formData.append("againstUser", againstUserId || ""); 
      formData.append("priority", form.priority);

      // ── FILES ───────────────────────────────────
      files.forEach((file) => {
        formData.append("evidenceFiles", file); // MUST match multer field name
      });
      console.log("Submitting complaint with data:", formData);

      // ── API CALL (Redux or fetch) ───────────────
      await dispatch(createComplaint(formData));

      setSubmitting(false);
      onClose();
    } catch (err) {
      console.error(err);
      setSubmitting(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;

    const selected = Array.from(e.target.files);

    // limit to 6 total files
    const updated = [...files, ...selected].slice(0, 6);

    setFiles(updated);

    // reset input so same file can be selected again
    e.target.value = "";
  };

  const canNext =
    form.subject.trim() &&
    form.category &&
    form.againstUserType &&
    form.againstUserName.trim();

  const canSubmit = canNext && form.description.trim().length >= 20;


  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/88 backdrop-blur-md"
        onClick={onClose}
      />

      <div
        className="relative z-10 w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-3xl border border-neutral-800 shadow-2xl"
        style={{ background: "#0e0e0e" }}
      >
        {/* Modal Header */}
        <div
          className="sticky top-0 z-10 px-6 py-5 border-b border-neutral-800 flex items-center justify-between"
          style={{ background: "#0e0e0eee", backdropFilter: "blur(8px)" }}
        >
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <span style={{ color: "#C2902D" }}>
                <IconAlert />
              </span>
              <p
                className="text-[10px] uppercase tracking-[0.25em] font-bold"
                style={{ color: "#C2902D" }}
              >
                File a Complaint
              </p>
            </div>
            <h2
              className="text-lg font-bold text-white"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              {step === 1 ? "Basic Information" : "Describe Your Complaint"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-neutral-500 hover:text-white transition-colors"
            style={{ background: "rgba(255,255,255,0.05)" }}
          >
            <IconClose />
          </button>
        </div>

        {/* Step indicator */}
        <div className="px-6 pt-5 flex items-center gap-3">
          {([1, 2] as const).map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all"
                style={{
                  background: step >= s ? "#C2902D" : "#1a1a1a",
                  color: step >= s ? "#000" : "#555",
                  border: step >= s ? "none" : "1px solid #333",
                }}
              >
                {s}
              </div>
              <span className="text-xs text-neutral-500">
                {s === 1 ? "Details" : "Description"}
              </span>
              {s < 2 && (
                <div
                  className="w-8 h-px"
                  style={{ background: step > s ? "#C2902D" : "#333" }}
                />
              )}
            </div>
          ))}
        </div>

        <div className="px-6 py-5 space-y-4">
          {/* ── Step 1 ────────────────────────────────────────────────── */}
          {step === 1 && (
            <>
              {/* Subject */}
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-medium mb-1.5">
                  Subject <span style={{ color: "#C2902D" }}>*</span>
                </label>
                <input
                  type="text"
                  maxLength={150}
                  placeholder="Brief title of your complaint…"
                  value={form.subject}
                  onChange={(e) =>
                    setForm({ ...form, subject: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-xl border border-neutral-800 bg-neutral-900 text-sm text-white placeholder-neutral-600 outline-none focus:border-[#C2902D] transition-colors"
                />
                <p className="text-[10px] text-neutral-700 mt-1 text-right">
                  {form.subject.length}/150
                </p>
              </div>

              {/* Category */}
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-medium mb-1.5">
                  Category <span style={{ color: "#C2902D" }}>*</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setForm({ ...form, category: cat })}
                      className="px-3 py-2.5 rounded-xl text-xs font-medium text-left border transition-all"
                      style={{
                        background:
                          form.category === cat ? "#C2902D15" : "#141414",
                        borderColor:
                          form.category === cat ? "#C2902D" : "#2a2a2a",
                        color: form.category === cat ? "#C2902D" : "#888",
                      }}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Against type + name */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-medium mb-1.5">
                    Against <span style={{ color: "#C2902D" }}>*</span>
                  </label>
                  <select
                    value={form.againstUserType}
                    disabled
                    className="w-full px-4 py-3 rounded-xl border border-neutral-800 bg-neutral-800 text-sm text-neutral-400 cursor-not-allowed"
                  >
                    <option value="Lawyer">Lawyer</option>
                    <option value="Client">Client</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-medium mb-1.5">
                    Name <span style={{ color: "#C2902D" }}>*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Full name…"
                    value={form.againstUserName}
                    readOnly
                    className="w-full px-4 py-3 rounded-xl border border-neutral-800 bg-neutral-800 text-sm text-neutral-400 cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Priority */}
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-medium mb-1.5">
                  Priority
                </label>
                <div className="flex gap-2">
                  {(["Low", "Medium", "High"] as ComplaintPriority[]).map(
                    (p) => (
                      <button
                        key={p}
                        onClick={() => setForm({ ...form, priority: p })}
                        className="flex-1 py-2.5 rounded-xl text-xs font-bold border transition-all"
                        style={{
                          background:
                            form.priority === p
                              ? `${PRIORITY_CONFIG[p].color}18`
                              : "#141414",
                          borderColor:
                            form.priority === p
                              ? PRIORITY_CONFIG[p].color
                              : "#2a2a2a",
                          color:
                            form.priority === p
                              ? PRIORITY_CONFIG[p].color
                              : "#666",
                        }}
                      >
                        {p}
                      </button>
                    ),
                  )}
                </div>
              </div>

              <button
                onClick={() => setStep(2)}
                disabled={!canNext}
                className="w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  background: canNext ? "#C2902D" : "#333",
                  color: canNext ? "#000" : "#666",
                }}
              >
                Continue <IconChevron />
              </button>
            </>
          )}

          {/* ── Step 2 ────────────────────────────────────────────────── */}
          {step === 2 && (
            <>
              {/* Description */}
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-medium mb-1.5">
                  Description <span style={{ color: "#C2902D" }}>*</span>
                </label>
                <textarea
                  rows={7}
                  maxLength={3000}
                  placeholder="Describe the issue in detail. Include dates, times, and any relevant context…"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-xl border border-neutral-800 bg-neutral-900 text-sm text-white placeholder-neutral-600 outline-none focus:border-[#C2902D] transition-colors resize-none leading-relaxed"
                />
                <p className="text-[10px] text-neutral-700 mt-1 text-right">
                  {form.description.length}/3000
                </p>
              </div>

              {/* Evidence upload */}
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-medium mb-1.5">
                  Evidence Files{" "}
                  <span className="text-neutral-700">(optional)</span>
                </label>
                <div
                  className="border border-dashed border-neutral-700 rounded-xl p-6 text-center cursor-pointer hover:border-[#C2902D]/50 transition-colors"
                  style={{ background: "#141414" }}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="flex flex-col items-center gap-2 text-neutral-600">
                    <input
                      type="file"
                      multiple
                      accept=".pdf,.png,.jpg,.jpeg"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <IconUpload />
                    <p className="text-xs">Click to attach files</p>
                    <p className="text-[10px] text-neutral-700">
                      PDF, PNG, JPG up to 10MB each
                    </p>
                  </div>
                </div>
                {files.length > 0 && (
                  <div className="mt-2 space-y-1.5">
                    {/* {files.map((f, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between px-3 py-2 rounded-lg border border-neutral-800 text-xs"
                        style={{ background: "#141414" }}
                      >
                        <div className="flex items-center gap-2 text-neutral-400">
                          <IconFile /> {f}
                        </div>
                        <button
                          onClick={() =>
                            setFiles((prev) =>
                              prev.filter((_, idx) => idx !== i),
                            )
                          }
                          className="text-neutral-600 hover:text-red-400 transition-colors"
                        >
                          <IconClose />
                        </button>
                      </div>
                    ))} */}
                    {files.map((file, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between px-3 py-2 rounded-lg border border-neutral-800 text-xs"
                        style={{ background: "#141414" }}
                      >
                        <div className="flex items-center gap-2 text-neutral-400">
                          <IconFile />
                          {file.name}
                        </div>

                        <button
                          onClick={() =>
                            setFiles((prev) =>
                              prev.filter((_, idx) => idx !== i),
                            )
                          }
                          className="text-neutral-600 hover:text-red-400 transition-colors"
                        >
                          <IconClose />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Summary */}
              <div
                className="rounded-xl border border-neutral-800 p-4 space-y-2"
                style={{ background: "#141414" }}
              >
                <p
                  className="text-[10px] uppercase tracking-widest font-bold"
                  style={{ color: "#C2902D" }}
                >
                  Summary
                </p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                  <span className="text-neutral-600">Against</span>
                  <span className="text-white font-medium">
                    {form.againstUserName} ({form.againstUserType})
                  </span>
                  <span className="text-neutral-600">Category</span>
                  <span className="text-white font-medium">
                    {form.category}
                  </span>
                  <span className="text-neutral-600">Priority</span>
                  <span
                    className="font-medium"
                    style={{ color: PRIORITY_CONFIG[form.priority].color }}
                  >
                    {form.priority}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 py-3.5 rounded-xl font-bold text-sm border border-neutral-800 text-neutral-400 hover:border-neutral-600 transition-all"
                  style={{ background: "#141414" }}
                >
                  ← Back
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={!canSubmit || submitting}
                  className="flex-[2] py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-40"
                  style={{
                    background: canSubmit ? "#C2902D" : "#333",
                    color: canSubmit ? "#000" : "#666",
                  }}
                >
                  {submitting ? (
                    <>
                      <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                      Submitting…
                    </>
                  ) : (
                    "Submit Complaint"
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
