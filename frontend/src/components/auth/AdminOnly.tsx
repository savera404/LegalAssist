"use client";

import { ReactNode } from "react";
import { useAppSelector } from "@/lib/redux/hooks";

interface AdminOnlyProps {
  children: ReactNode;
}

export default function AdminOnly({ children }: AdminOnlyProps) {
  const user = useAppSelector((state) => state.auth.user);

  const isAdmin = user?.role === "admin";

  if (!isAdmin) return null;

  return <>{children}</>;
}

