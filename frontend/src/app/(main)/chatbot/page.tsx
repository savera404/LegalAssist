"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";

export default function ChatBotPage() {
  const iframeRef = useRef(null);
  const router = useRouter();
  const user = useSelector((state: any) => state.auth.user);
  const isAuthenticated = useSelector(
    (state: any) => state.auth.isAuthenticated,
  );
  const [hydrated, setHydrated] = useState(false);

  // Hydration guard
  useEffect(() => {
    setHydrated(true);
  }, []);

  // Auth redirect — only after hydration
  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, hydrated]);

  // READY handshake — replaces the old handleLoad
  useEffect(() => {
    const iframe = iframeRef.current as HTMLIFrameElement | null;

    const handleMessage = (event: MessageEvent) => {
      // Vite app signals it's ready → send user data
      if (event.data.type === "READY") {
        iframe?.contentWindow?.postMessage(
          {
            type: "AUTH_USER",
            user: user ? { id: user.id, role: user.role } : null,
          },
          "http://localhost:5173",
        );
      }

      // Vite app wants to navigate to a lawyer profile
      if (event.data.type === "NAVIGATE_TO_LAWYER") {
        router.push(`/profile/${event.data.id}`);
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [user]);

  if (!hydrated || !isAuthenticated) {
    return (
      <div
        style={{ width: "100%", height: "100vh", backgroundColor: "#1a1a1a" }}
      />
    );
  }

  return (
    <iframe
      ref={iframeRef}
      src="http://localhost:5173"
      style={{ width: "100%", height: "100vh", border: "none" }}
    />
  );
}
