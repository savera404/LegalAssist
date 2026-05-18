"use client"
import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppSelector } from '@/lib/redux/hooks';

export default function ProfileRedirect() {
  const router = useRouter();
  const { user } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (user?.id) {
      // Redirect to the user's dynamic profile page
      router.replace(`/profile/${user.id}`);
    } else {
      // If no user, redirect to login
      router.replace('/login');
    }
  }, [user, router]);

  return (
    <div className="lg:mt-16 min-h-screen text-white flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
        <p className="mt-2">Redirecting to profile...</p>
      </div>
    </div>
  );
}