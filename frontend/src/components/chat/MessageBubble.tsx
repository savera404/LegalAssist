"use client";

import { useState, useEffect } from "react";
import { Message } from "@/types/chat";
import { getImageUrl } from "@/utils/imageUtils";
import { useAppDispatch } from "@/lib/redux/hooks";
import { editMessageApi, deleteMessageApi } from "@/lib/redux/slices/chatSlice";

interface Props {
  message: Message;
  previousMessage?: Message;
  isSelf: boolean;
  isFirst: boolean;
  isLast: boolean;
}

export default function MessageBubble({
  message,
  previousMessage,
  isSelf,
  isFirst,
  isLast,
}: Props) {
  const [formattedTime, setFormattedTime] = useState("");
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const dispatch = useAppDispatch();
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(message.text || "");

  const messageDate = new Date(message.createdAt);
  const prevDate = previousMessage ? new Date(previousMessage.createdAt) : null;
  console.log("Message: ", message);

  const diffMinutes = (Date.now() - messageDate.getTime()) / 1000 / 60;
  const isEditable = isSelf && diffMinutes <= 15;

  const handleEdit = () => {
    setIsEditing(true);
    setEditText(message.text || "");
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
  };

  const handleSaveEdit = () => {
    if (editText.trim() && editText !== message.text) {
      dispatch(
        editMessageApi({ messageId: message._id, text: editText.trim() }),
      );
    }
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this message?")) {
      dispatch(deleteMessageApi({ messageId: message._id }));
    }
  };

  useEffect(() => {
    const hours = messageDate.getHours();
    const minutes = messageDate.getMinutes().toString().padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    const h = hours % 12 || 12;
    setFormattedTime(`${h}:${minutes} ${ampm}`);
  }, [message.createdAt]);

  // Determine if we should show the time
  let showTime = false;
  if (!previousMessage) {
    showTime = true; // always show for the first message
  } else if (
    prevDate &&
    (prevDate.getHours() !== messageDate.getHours() ||
      prevDate.getMinutes() !== messageDate.getMinutes())
  ) {
    showTime = true; // show if hours or minutes are different
  }

  const sender = message.sender ?? {
    _id: "",
    firstName: "Unknown",
    lastName: "",
    profileImg: null,
  };

  return (
    <div
      className={`flex ${isSelf ? "flex-row-reverse" : "flex-row"} items-end gap-2 px-6
      ${isFirst ? "pt-[10px]" : "pt-[2px]"} 
      ${isLast ? "pb-[10px]" : "pb-[2px]"}`}
    >
      {/* Avatar */}
      {/* <div className="w-[28px] flex-shrink-0">
        {!isSelf && isLast && (
          sender.profileImg ? (
            <img
              src={getImageUrl(sender.profileImg)}
              alt={sender.firstName}
              className="w-[28px] h-[28px] rounded-full object-cover border"
            />
          ) : (
            <div className="w-[28px] h-[28px] rounded-full bg-gradient-to-br from-[#C2902D] to-[#7a5518] flex items-center justify-center text-[10px] font-bold text-white">
              {sender.firstName?.[0]}{sender.lastName?.[0]}
            </div>
          )
        )}
      </div> */}

      {/* Bubble */}
      <div
        className={`max-w-[65%] flex flex-col gap-[3px] ${
          isSelf ? "items-end" : "items-start"
        }`}
      >
        <div
          className={`px-[14px] py-[10px] text-[14px] break-words
          ${isSelf ? "bg-gradient-to-br from-[#C2902D] to-[#7a5518] text-white" : "bg-[rgba(255,255,255,0.055)] text-[#e8d5b0]"}
          ${
            isSelf
              ? isFirst
                ? "rounded-[16px_16px_4px_16px]"
                : "rounded-[16px_4px_4px_16px]"
              : isFirst
                ? "rounded-[4px_16px_16px_16px]"
                : "rounded-[4px_16px_16px_4px]"
          }`}
        >
          {isEditing ? (
            <div className="flex flex-col gap-2 min-w-[200px]">
              <input
                type="text"
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="w-full bg-[rgba(0,0,0,0.2)] text-white px-2 py-1 rounded border border-[rgba(255,255,255,0.2)] outline-none"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSaveEdit();
                  if (e.key === "Escape") handleCancelEdit();
                }}
              />
              <div className="flex justify-end gap-2 text-xs">
                <button
                  onClick={handleCancelEdit}
                  className="text-[rgba(255,255,255,0.7)] hover:text-white transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveEdit}
                  className="bg-[#C2902D] text-white px-2 py-[2px] rounded hover:bg-[#a67b26] transition font-bold"
                >
                  Save
                </button>
              </div>
            </div>
          ) : (
            <>
              {message.text && <div>{message.text}</div>}
              {message.attachment && (
                <div className={message.text ? "mt-2" : ""}>
                  {message.attachment.type === "image" ? (
                    <img
                      src={getImageUrl(message.attachment.url)}
                      alt={message.attachment.name}
                      className="max-w-[200px] h-auto rounded cursor-pointer"
                      onClick={() =>
                        setPreviewImage(getImageUrl(message.attachment!.url))
                      }
                    />
                  ) : (
                    <a
                      href={getImageUrl(message.attachment.url)}
                      download={message.attachment.name}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-blue-400 underline hover:text-blue-300"
                    >
                      {message.attachment.name}
                    </a>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        <div className="flex items-center gap-3 text-[10px] text-gray-500">
          {showTime && (
            <div className="flex items-center">
              {formattedTime}
              {isSelf && <span className="ml-1">✓</span>}
            </div>
          )}
          {isEditable && !isEditing && (
            <div className="flex items-center gap-2 opacity-60 hover:opacity-100 transition-opacity">
              <button
                onClick={handleEdit}
                className="hover:text-[#e8d5b0] transition-colors"
              >
                Edit
              </button>
              <button
                onClick={handleDelete}
                className="hover:text-red-400 transition-colors"
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
      {previewImage && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50"
          onClick={() => setPreviewImage(null)}
        >
          <div className="relative">
            <img
              src={previewImage}
              className="max-w-[90vw] max-h-[90vh] rounded shadow-lg"
            />

            {/* Download button */}
            <a
              href={previewImage}
              download
              className="absolute top-2 right-2 bg-white text-black px-3 py-1 rounded text-sm"
            >
              Download
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
