"use client"
import AuthInitializer from "@/components/auth/AuthInitializer";
import Navbar from "@/components/common/Navbar";
import ChatBotWidget from "@/components/chatbot_widget/chatbot_widget";  // add this
import { useEffect } from "react";
import {socket} from "@/lib/socket"
import { useAppSelector } from "@/lib/redux/hooks";
import { useRouter } from "next/navigation";
import { CallProvider } from "@/lib/redux/CallProvider";
import GlobalCallUI from "@/components/chat/GlobalCallPopup";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useAppSelector((state) => state.auth);
  const router = useRouter();

  useEffect(() => {
    socket.connect();

    return () => {
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    if (user?.id) {
      console.log("REGISTERING USER:", user.id);
      socket.emit("register", user.id);
    }
  }, [user]);

  useEffect(() => {
    if (user?.role === 'admin') {
      router.push('/admin/categories');
    }
  }, [user, router]);

  return (
    <CallProvider>
    <AuthInitializer>
      <Navbar />
      <GlobalCallUI />
      {children}
      <ChatBotWidget />
    </AuthInitializer>
    </CallProvider>
  );
}