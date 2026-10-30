"use client";

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface BTokenPromoToastProps {
  settings?: any;
}

export default function BTokenPromoToast({ settings }: BTokenPromoToastProps) {
  const pathname = usePathname();
  const [isVisible, setIsVisible] = useState(false);
  const [progress, setProgress] = useState(100);

  // Check if pathname is root or root with locale prefix
  const isHomePage = pathname === '/' || /^\/[a-z]{2}(-[a-z]{2})?$/i.test(pathname);

  const isAnnouncementActive =
    settings?.announcement_active === '1' ||
    settings?.announcement_active === true ||
    settings?.announcement_active === 'true';

  useEffect(() => {
    if (!isHomePage) {
      setIsVisible(false);
      return;
    }

    // Kalau ada pengumuman aktif, tunggu sampai user close dulu
    if (isAnnouncementActive) {
      const hasSeen = sessionStorage.getItem('announcement_seen');
      if (!hasSeen) {
        // Polling sampai pengumuman ditutup (maks 60 detik)
        const pollInterval = setInterval(() => {
          if (sessionStorage.getItem('announcement_seen')) {
            clearInterval(pollInterval);
            startToast();
          }
        }, 300);

        const maxWait = setTimeout(() => {
          clearInterval(pollInterval);
        }, 60000);

        return () => {
          clearInterval(pollInterval);
          clearTimeout(maxWait);
        };
      }
    }

    // Tidak ada pengumuman aktif, langsung tampilkan
    startToast();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHomePage, isAnnouncementActive]);

  function startToast() {
    setIsVisible(true);
    setProgress(100);

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev <= 0) return 0;
        return prev - 1; // 100 steps × 100ms = 10 detik
      });
    }, 100);

    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 10000);

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }

  if (!isHomePage) return null;
  if (!isVisible) return null;

  return (
    <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] w-[95%] max-w-2xl animate-in slide-in-from-top-10 fade-in duration-500">
      <div className="bg-dark-card border-2 border-yellow-500/40 p-6 md:p-8 rounded-3xl shadow-[0_25px_60px_-15px_rgba(234,179,8,0.4)] relative overflow-hidden flex flex-col gap-6 md:gap-8">
        
        {/* Glow background */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500/10 blur-[80px] rounded-full pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-40 h-40 bg-yellow-500/10 blur-[60px] rounded-full pointer-events-none"></div>
        
        {/* Close button */}
        <button 
          onClick={() => setIsVisible(false)}
          className="absolute top-4 right-4 text-gray-400 hover:text-white bg-dark-bg/60 hover:bg-dark-bg p-2 rounded-full z-20 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>

        <div className="flex flex-col md:flex-row items-center gap-6 md:gap-8 relative z-10">
          <div className="flex-shrink-0 relative w-24 h-24 md:w-32 md:h-32">
            <div className="absolute inset-0 bg-yellow-500/30 blur-2xl rounded-full animate-pulse-slow"></div>
            <Image 
              src="/btoken.png" 
              alt="BToken Logo" 
              width={128} 
              height={128}
              className="relative z-10 drop-shadow-2xl"
            />
          </div>
          <div className="flex-1 text-center md:text-left pr-0 md:pr-8">
            <h3 className="text-xl md:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-yellow-600 leading-tight mb-3">
              Lebih Hemat Pakai DM-Credits (DMC)
            </h3>
            <p className="text-gray-200 text-sm md:text-base leading-relaxed">
              Dapatkan diskon eksklusif dan kemudahan transaksi tanpa ribet. Semakin banyak saldo, semakin banyak cuannya!
            </p>
          </div>
        </div>
        
        <Link 
          href="/dashboard" 
          className="relative z-10 w-full flex items-center justify-center gap-3 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-black py-4 rounded-xl font-extrabold text-lg transition-all shadow-lg shadow-yellow-500/30 hover:scale-[1.02]"
          onClick={() => setIsVisible(false)}
        >
          Top Up DM-Credits (DMC) Sekarang
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6"></path></svg>
        </Link>
        
        {/* Progress bar 10 detik */}
        <div className="absolute bottom-0 left-0 h-1.5 bg-dark-bg w-full">
          <div 
            className="h-full bg-gradient-to-r from-yellow-400 to-yellow-600 transition-all duration-100 ease-linear shadow-[0_0_10px_rgba(234,179,8,0.8)]"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
}
