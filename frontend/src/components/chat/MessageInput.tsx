"use client";

import { useAppSelector } from "@/lib/redux/hooks";
import { useState, useRef, useEffect } from "react";

interface Props {
  onSend: (msg: string, file?: File) => void;
  disabled?: boolean;
  placeholder?: string;
}

export default function MessageInput({
  onSend,
  disabled = false,
  placeholder = "Type your message… (Enter to send)",
}: Props) {
  const [text, setText] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { chatRoom } = useAppSelector((state) => state.chat);
  const isBlocked = chatRoom?.isBlocked;

  // Auto-grow textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 120) + "px";
  }, [text]);

  const handleSend = () => {
    if ((!text.trim() && !selectedFile) || disabled) return;
    onSend(text.trim(), selectedFile || undefined);
    setText("");
    setSelectedFile(null);
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleAttachClick = () => {
    fileInputRef.current?.click();
  };

  const canSend =
    (text.trim().length > 0 || selectedFile) && !disabled && !isBlocked;
  return (
    <div className="px-4 pt-3 pb-[14px] bg-gradient-to-b from-[#0d0c09] to-[#111009] border-t border-[rgba(194,144,45,0.1)] flex-shrink-0">
      {isBlocked && (
        <p className="text-red-500 text-sm mt-2 text-center mb-2">
          This conversation has been blocked.
        </p>
      )}
      <div
        className={`flex gap-[10px] items-end bg-[rgba(255,255,255,0.04)] rounded-[14px] px-2 py-2 pl-4 transition-colors
        ${
          canSend
            ? "border border-[rgba(194,144,45,0.35)]"
            : "border border-[rgba(194,144,45,0.15)]"
        }`}
      >
        {/* Selected file display */}
        {selectedFile && (
          <div className="flex items-center gap-2 bg-[rgba(194,144,45,0.1)] rounded px-2 py-1 text-xs text-[#e8d5b0]">
            📎 {selectedFile.name}
            <button
              onClick={() => setSelectedFile(null)}
              className="text-red-400 hover:text-red-300"
            >
              ✕
            </button>
          </div>
        )}

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={disabled || isBlocked}
          placeholder={placeholder}
          rows={1}
          className="flex-1 bg-transparent border-none outline-none text-[#e8d5b0] text-[14px] leading-[1.55] resize-none font-sans py-[4px] max-h-[120px] overflow-y-auto"
        />

        {/* Attach button */}
        <button
          onClick={handleAttachClick}
          disabled={disabled}
          title="Attach file"
          className="w-[40px] h-[40px] rounded-[10px] bg-[rgba(255,255,255,0.04)] border border-[rgba(194,144,45,0.15)] text-[#8B7355] flex items-center justify-center flex-shrink-0 cursor-pointer hover:bg-[rgba(194,144,45,0.1)] hover:border-[rgba(194,144,45,0.3)] transition-all"
        >
          📎
        </button>

        {/* Send button */}
        <button
          onClick={handleSend}
          disabled={!canSend}
          title="Send message"
          className={`w-[40px] h-[40px] rounded-[10px] flex items-center justify-center flex-shrink-0 transition-all
          ${
            canSend
              ? "bg-gradient-to-br from-[#C2902D] to-[#7a5518] cursor-pointer shadow-[0_3px_14px_rgba(194,144,45,0.3)]"
              : "bg-[rgba(255,255,255,0.04)] cursor-not-allowed"
          }`}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path
              d="M22 2L11 13M22 2L15 22L11 13M11 13L2 9L22 2"
              stroke={canSend ? "#fff" : "#4b5563"}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,.pdf,.doc,.docx,.txt"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {/* Footer hint */}
      <p className="mt-[7px] text-center text-[9px] text-[rgba(107,114,128,0.45)] tracking-[0.05em] uppercase">
        Protected by attorney–client privilege · All messages encrypted
      </p>
    </div>
  );
}
