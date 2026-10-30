"use client";

import { SessionProvider } from "next-auth/react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function Providers({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  useEffect(() => {
    // Hanya refresh saat window kembali fokus (misalnya kembali dari admin panel)
    // Jangan panggil router.refresh() tanpa syarat — bisa menyebabkan flicker & session inconsistency
    const handleFocus = () => {
      router.refresh();
    };

    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [router]);

  return <SessionProvider>{children}</SessionProvider>;
}