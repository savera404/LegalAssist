

"use client";

import { useEffect, useRef } from "react";
import { Message } from "@/types/chat";
import MessageBubble from "./MessageBubble";

interface Props {
  Messages: Message[];
  currentUserId: string;
}

function DateDivider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 px-6 py-3">
      <div className="flex-1 h-[1px] bg-[rgba(194,144,45,0.1)]" />
      <span className="text-[10px] text-gray-500 px-[10px] py-[3px] border rounded-full">
        {label}
      </span>
      <div className="flex-1 h-[1px] bg-[rgba(194,144,45,0.1)]" />
    </div>
  );
}


function getDateLabel(date: string): string {
  const d = new Date(date);
  const today = new Date();
  
  // Reset hours, minutes, seconds for accurate day difference
  const msgDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const todayDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  
  const diffTime = todayDay.getTime() - msgDay.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";

  return d.toLocaleDateString("en-PK", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function MessageList({ Messages, currentUserId }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [Messages]);

  const getSenderId = (msg: Message) => msg.sender?._id ?? msg.senderId ?? "";

  const grouped = Messages.map((msg, i) => {
    const senderId = getSenderId(msg);
    const prevSenderId = i > 0 ? getSenderId(Messages[i - 1]) : undefined;
    const nextSenderId = i < Messages.length - 1 ? getSenderId(Messages[i + 1]) : undefined;

    return {
      msg,
      isFirst: i === 0 || prevSenderId !== senderId,
      isLast: i === Messages.length - 1 || nextSenderId !== senderId,
    };
  });

  let lastDateLabel = "";

  return (
    <div className="flex flex-col py-2">
      {Messages.length === 0 && (
        <div className="text-center p-10">No Messages yet</div>
      )}

      {grouped.map(({ msg, isFirst, isLast }) => {
        const dl = getDateLabel(msg.createdAt);
        const showDivider = dl !== lastDateLabel;
        if (showDivider) lastDateLabel = dl;

        return (
          <div key={msg._id}>
            {showDivider && <DateDivider label={dl} />}

            <MessageBubble
              message={msg}
              isSelf={getSenderId(msg) === currentUserId}
              isFirst={isFirst}
              isLast={isLast}
            />
          </div>
        );
      })}

      <div ref={bottomRef} />
    </div>
  );
}