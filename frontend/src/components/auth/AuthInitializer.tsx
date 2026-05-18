"use client";

import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import { loadUserFromCookie } from "@/lib/redux/slices/authSlice";
import { getLawyerProfile } from "@/lib/redux/slices/profileSlice";

export default function AuthInitializer({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const { profile, loading } = useAppSelector((state) => state.profile);

  useEffect(() => {
    // Load user from cookie on app initialization
    dispatch(loadUserFromCookie());
  }, [dispatch]);


  // Fetch lawyer profile if user is authenticated as a lawyer and profile not loaded
  useEffect(() => {
    if (isAuthenticated && user?.role === 'lawyer' && !profile && !loading) {
      dispatch(getLawyerProfile());
    }
  }, [dispatch, isAuthenticated, user, profile, loading]);

  return <>{children}</>;
}