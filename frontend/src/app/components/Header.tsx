"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import NavbarLinks from "./NavbarLinks";
import SearchBar from "./SearchBar";

export default function Header({ session: serverSession, settings }: { session: any, settings: any }) {
  const { data: clientSession, status } = useSession();
  
  // BUG FIX #6: Jangan gunakan serverSession sebagai fallback kalau status sudah resolved
  // Ini mencegah tampilan nama user yang stale setelah logout
  const session = status === "loading" 
    ? (clientSession || serverSession) 
    : clientSession;
  
  const webName = settings?.nama_toko || "BangBeliDM";
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [balance, setBalance] = useState<number | null>(null);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  // BUG FIX #1: Logout juga harus invalidate token di backend Laravel
  // Kalau tidak, Bearer token di DB tetap aktif meski user sudah logout dari frontend
  const handleLogout = async () => {
    setIsProfileDropdownOpen(false);
    setIsMobileMenuOpen(false);
    
    // 1. Invalidate token di backend Laravel Sanctum
    if (clientSession?.user?.accessToken) {
      try {
        await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'}/auth/logout`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${clientSession.user.accessToken}`,
              'Accept': 'application/json',
            },
          }
        );
      } catch (e) {
        // Lanjutkan logout meskipun backend request gagal
      }
    }
    
    // 2. Hapus cookie NextAuth via custom route (server-side cookie deletion)
    try {
      await fetch('/api/custom-logout', { method: 'POST' });
    } catch (e) {}
    
    // 3. Sign out dari NextAuth (hapus JWT session)
    await signOut({ redirect: false });
    
    // 4. Hard redirect untuk clear semua state
    window.location.href = '/';
  };

  useEffect(() => {
    if (session?.user?.accessToken) {
      fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${session.user.accessToken}`,
          'Accept': 'application/json'
        },
        cache: 'no-store'
      })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setBalance(data.data.balance);
        }
      })
      .catch(e => console.error('Failed to fetch balance in header:', e));
    } else if (!session) {
      // Reset balance saat logout
      setBalance(null);
    }
  }, [session]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target as Node)) {
        setIsProfileDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-[#18181b]/40 backdrop-blur-lg border-b border-gray-800/30 shadow-md">
      {/* Desktop Header */}
      <div className="hidden lg:block container mx-auto px-4">
        <div className="flex items-center justify-between h-20 gap-8">
          {/* Left Side: Logo & Links */}
          <div className="flex items-center gap-8">
            <a href="/" className="flex-shrink-0 flex items-center">
              {settings?.logo_toko ? (
                <img src={settings.logo_toko} alt={webName} className="h-14 object-contain" />
              ) : (
                <div className="w-14 h-14 bg-primary rounded flex items-center justify-center font-bold italic text-black text-3xl">{webName[0]}</div>
              )}
            </a>
            {/* Desktop Links */}
            <div className="flex items-center text-sm">
              <NavbarLinks />
            </div>
          </div>

          {/* Right Side: Search, Lang, Auth */}
          <div className="flex items-center gap-4 flex-1 justify-end">
            {/* Search */}
            <div className="flex-1 max-w-sm">
              <SearchBar />
            </div>

            {/* BTOKEN Balance (Desktop) */}
            {session && (
              <Link 
                href="/dashboard/topup"
                className="hidden lg:flex items-center gap-2 bg-dark-card border border-gray-700 hover:border-primary px-4 py-1.5 rounded-full transition-all duration-300 group shadow-md"
                title="Top Up DM-Credits"
              >
                <img src="/btoken.png" alt="DMC" className="w-5 h-5 drop-shadow-[0_0_5px_rgba(6,182,212,0.8)] group-hover:scale-110 transition-transform duration-300" />
                <span className="text-sm font-extrabold text-primary">
                  {balance !== null ? `Rp ${Number(balance).toLocaleString('id-ID')}` : '...'}
                 </span>
              </Link>
            )}

            {/* Auth */}
            <div className="flex items-center gap-3">
              {session ? (
                <div className="relative" ref={profileDropdownRef}>
                  <button 
                    onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                    className="flex items-center gap-2 font-bold text-white bg-dark-card px-3 py-1.5 rounded-full border border-gray-700 hover:border-primary transition-colors text-sm focus:outline-none"
                  >
                    <div className="w-6 h-6 bg-gradient-to-r from-primary to-blue-600 rounded-full flex items-center justify-center text-black text-xs">{(session.user?.name || "U")[0]}</div>
                    <span>{session.user?.name}</span>
                    <svg className={`w-4 h-4 transition-transform duration-200 ${isProfileDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </button>
                  
                  {isProfileDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-dark-card border border-gray-700 rounded-xl shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-2">
                      <div className="px-4 py-2 border-b border-gray-800">
                        <p className="text-xs text-gray-400">Masuk sebagai</p>
                        <p className="text-sm font-bold text-white truncate">{session.user?.email}</p>
                      </div>
                      <Link 
                        href="/dashboard" 
                        className="block px-4 py-2 text-sm text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
                        onClick={() => setIsProfileDropdownOpen(false)}
                      >
                        Dashboard
                      </Link>
                      {(session.user?.role === 'Admin' || session.user?.role === 'Superadmin' || session.user?.role === 'super_admin') && (
                        <a
                          href={process.env.NEXT_PUBLIC_ADMIN_URL || "https://bangbelidm.com/admin"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block px-4 py-2 text-sm text-primary hover:bg-gray-800 hover:text-white transition-colors font-semibold"
                          onClick={() => setIsProfileDropdownOpen(false)}
                        >
                          Admin Panel
                        </a>
                      )}
                      <button 
                        onClick={handleLogout}
                        className="block w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
                      >
                        Keluar
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <Link href="/login" className="flex items-center gap-1 hover:text-primary transition-colors font-bold text-sm text-gray-300">
                    Masuk
                  </Link>
                  <Link href="/register" className="flex items-center gap-1 bg-gradient-to-r from-primary to-blue-600 text-black px-4 py-1.5 rounded-full hover:scale-105 transition-transform font-bold text-sm">
                    Daftar
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Header */}
      <div className="lg:hidden container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex-shrink-0 flex items-center">
            {settings?.logo_toko ? (
              <img src={settings.logo_toko} alt={webName} className="h-10 object-contain" />
            ) : (
              <div className="w-10 h-10 bg-primary rounded flex items-center justify-center font-bold italic text-black text-2xl">{webName[0]}</div>
            )}
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Search Icon */}
            <button 
              onClick={() => {
                setIsMobileSearchOpen(!isMobileSearchOpen);
                if (isMobileMenuOpen) setIsMobileMenuOpen(false);
              }} 
              className={`p-2 rounded-lg transition-colors ${isMobileSearchOpen ? 'bg-primary text-black' : 'text-gray-300 hover:bg-gray-800'}`}
            >
              <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
            </button>

            {/* Hamburger */}
            <button 
              onClick={() => {
                setIsMobileMenuOpen(!isMobileMenuOpen);
                if (isMobileSearchOpen) setIsMobileSearchOpen(false);
              }} 
              className={`p-2 rounded-lg transition-colors ${isMobileMenuOpen ? 'bg-primary text-black' : 'text-gray-300 hover:bg-gray-800'}`}
            >
              <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={isMobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16m-7 6h7"}></path></svg>
            </button>
          </div>
        </div>

        {/* Mobile Search Dropdown */}
        {isMobileSearchOpen && (
          <div className="pb-4 pt-1 animate-in slide-in-from-top-2">
            <SearchBar />
          </div>
        )}

        {/* Mobile Menu Dropdown */}
        {isMobileMenuOpen && (
          <div className="py-4 border-t border-gray-800 animate-in slide-in-from-top-2 max-h-[80vh] overflow-y-auto no-scrollbar">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col">
                <NavbarLinks isMobile={true} />
              </div>
              
              <div className="flex flex-col gap-3 pt-4 border-t border-gray-800 px-2">
                {session ? (
                  <div className="flex flex-col gap-2">
                    <Link href="/dashboard" className="flex items-center gap-3 font-bold text-white bg-dark-card p-3 rounded-xl border border-gray-700 hover:border-primary transition-colors" onClick={() => setIsMobileMenuOpen(false)}>
                      <div className="w-8 h-8 bg-gradient-to-r from-primary to-blue-600 rounded-full flex items-center justify-center text-black text-sm">{(session.user?.name || "U")[0]}</div>
                      <div className="flex flex-col">
                        <span className="text-xs text-gray-400 font-normal">Welcome back,</span>
                        <span>{session.user?.name}</span>
                      </div>
                    </Link>
                    {(session.user?.role === 'Admin' || session.user?.role === 'Superadmin' || session.user?.role === 'super_admin') && (
                      <a
                        href={process.env.NEXT_PUBLIC_ADMIN_URL || "https://bangbelidm.com/admin"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 font-bold text-primary bg-primary/10 p-3 rounded-xl border border-primary/30 hover:bg-primary/20 transition-colors text-left"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-black text-sm">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                        </div>
                        <div className="flex flex-col">
                          <span>Admin Panel</span>
                          <span className="text-xs text-primary/70 font-normal">Kelola Website</span>
                        </div>
                      </a>
                    )}
                    <Link href="/dashboard/topup" className="flex items-center justify-between font-bold text-white bg-dark-card p-3 rounded-xl border border-gray-700 hover:border-primary transition-colors" onClick={() => setIsMobileMenuOpen(false)}>
                      <div className="flex items-center gap-2">
                        <img src="/btoken.png" alt="DMC" className="w-6 h-6 drop-shadow-[0_0_3px_rgba(6,182,212,0.8)]" />
                        <span className="text-sm text-gray-300">DM-Credits</span>
                      </div>
                      <span className="text-md font-extrabold text-primary">
                        {balance !== null ? `Rp ${Number(balance).toLocaleString('id-ID')}` : '...'}
                      </span>
                    </Link>
                    <button 
                      onClick={handleLogout}
                      className="text-center bg-red-500/10 text-red-500 py-3 rounded-xl border border-red-500/20 font-bold hover:bg-red-500/20 transition-colors"
                    >
                      Keluar
                    </button>
                  </div>
                ) : (
                  <>
                    <Link href="/login" className="text-center bg-dark-card py-3 rounded-xl border border-gray-700 font-bold text-white hover:bg-gray-800 transition-colors">
                      Masuk
                    </Link>
                    <Link href="/register" className="text-center bg-gradient-to-r from-primary to-blue-600 text-black py-3 rounded-xl font-bold hover:scale-[1.02] transition-transform">
                      Daftar Akun Baru
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
