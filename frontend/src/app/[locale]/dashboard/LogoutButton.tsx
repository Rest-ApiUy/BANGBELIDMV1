"use client";

import { signOut, useSession } from "next-auth/react";

export default function LogoutButton() {
  const { data: session } = useSession();

  const handleLogout = async () => {
    // BUG FIX #1: Invalidate token di backend Laravel Sanctum terlebih dahulu
    // Tanpa ini, Bearer token tetap aktif di DB meski user sudah logout
    if (session?.user?.accessToken) {
      try {
        await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'}/auth/logout`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${session.user.accessToken}`,
              'Accept': 'application/json',
            },
          }
        );
      } catch (e) {
        // Lanjutkan logout meskipun request backend gagal
      }
    }
    
    // Hapus cookie NextAuth via server-side route
    try {
      await fetch('/api/custom-logout', { method: 'POST' });
    } catch (e) {}
    
    // Sign out dari NextAuth
    await signOut({ redirect: false });
    
    // Hard redirect untuk clear semua state
    window.location.href = '/';
  };

  return (
    <button 
      onClick={handleLogout}
      className="px-4 py-2 bg-red-500/10 text-red-500 font-semibold rounded-lg border border-red-500/20 hover:bg-red-500 hover:text-white transition-colors text-sm"
    >
      Keluar Akun
    </button>
  );
}