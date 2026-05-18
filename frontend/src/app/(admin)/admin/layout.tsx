"use client";
import Navbar from "@/components/admin/common/Navbar";
import AdminOnly from "@/components/auth/AdminOnly";
import AuthInitializer from "@/components/auth/AuthInitializer";
import { useAppSelector } from "@/lib/redux/hooks";
import { useRouter } from "next/dist/client/components/navigation";
import { useEffect, useState } from "react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const {user, isAuthenticated} = useAppSelector((state) => state.auth);
  const [hasCheckedAuth, setHasCheckedAuth] = useState(false);

  useEffect(() => {
    setHasCheckedAuth(true);
  }, []);

  useEffect(() => {
      if (!hasCheckedAuth) return;
      if (user?.role === 'client' || user?.role === 'lawyer') {
        router.push('/');
      }
      
    }, [user, router, hasCheckedAuth]);

  useEffect(() => {
    if (!hasCheckedAuth) return;
    if (!isAuthenticated) {
      router.push("/admin/login"); // Redirect to home page or dashboard
    }
  }, [isAuthenticated, router, hasCheckedAuth]);
  
  return (
    <AuthInitializer>
      <AdminOnly>
        <Navbar />
        {children}
      </AdminOnly>
    </AuthInitializer>
  );
}