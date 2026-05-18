"use client";
import { useRouter, usePathname } from "next/navigation";  // ← next/navigation not next/router

export default function ChatBotWidget() {
  const router = useRouter();
  const pathname = usePathname();  // ← separate hook, not router.pathname

  if (pathname === "/chatbot" || pathname === "/login" || pathname === "/signup" || pathname === "/chat" || pathname=== '/signup/lawyer' || pathname === 'signup/client') return null;
  return (
    <button
      onClick={() => router.push("/chatbot")}
      className="fixed top-100 left-270 z-50 w-50 h-50 hover:scale-110 transition-transform block"
    >
      <img src="/finalmascot.png" 
      alt="Chat With ADIL AI" 
      style={{ width: "180px", height: "auto", display: "block" }} />
    </button>
  );
}