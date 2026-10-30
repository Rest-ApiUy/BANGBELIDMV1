'use client';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, usePathname } from 'next/navigation';
import {
  bangbelidmDashboardUrl,
  jokiLoginUrl,
  resolveBangbelidmOrigin,
} from '@/lib/bangbelidmLinks';

export default function JokiNavbar() {
  const { data: session, status } = useSession();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const pathname = usePathname();
  const params = useParams();
  const locale = (params?.locale as string) || 'id-id';
  const basePath = `/joki/${locale}`;

  const [target, setTarget] = useState<string | null>(null);
  
  useEffect(() => {
    setTarget(resolveBangbelidmOrigin());
  }, []);

  useEffect(() => {
    setDropdownOpen(false);
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const handleLogout = useCallback(async () => {
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    // 1. Invalidate token Sanctum di backend — tanpa ini Bearer token tetap
    //    aktif di DB meski user sudah logout dari frontend.
    try {
      const token = session?.user?.accessToken;
      if (token) {
        await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'}/auth/logout`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Accept': 'application/json',
            },
          }
        );
      }
    } catch {
      // lanjutkan logout walau backend gagal dihubungi
    }
    try {
      await fetch('/api/custom-logout', { method: 'POST' });
    } catch {
      // ignore
    }
    const { signOut } = await import('next-auth/react');
    await signOut({ callbackUrl: '/' });
  }, [session]);

  const isActive = (path: string) => pathname === path || pathname.startsWith(path + '/');

  const navLinks = [
    { href: `${basePath}#paket`, label: 'Paket' },
    { href: `${basePath}/order`, label: 'Order' },
    { href: `${basePath}/cek-order`, label: 'Cek Pesanan' },
    { href: `${basePath}/faq`, label: 'FAQ' },
  ];

  const dashboardUrl = bangbelidmDashboardUrl();
  const backHref = target || '/';

  return (
    <div className="navbar bg-base-100/90 backdrop-blur-md shadow-sm border-b border-base-200 sticky top-0 z-50 px-4 md:px-8">
      <div className="navbar-start">
        <div className="dropdown">
          <button
            type="button"
            className={`joki-mobile-menu-button btn btn-ghost lg:hidden${mobileMenuOpen ? ' is-open' : ''}`}
            aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="joki-mobile-navigation"
            onClick={() => setMobileMenuOpen(open => !open)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h8m-8 6h16" />
            </svg>
            <span className="sr-only">{mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}</span>
          </button>
          {mobileMenuOpen && (
            <ul tabIndex={0} className="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow-lg bg-base-100 rounded-box w-64 border border-base-200">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={isActive(link.href) ? 'active bg-primary/10 text-primary font-semibold' : ''}>
                    {link.label}
                  </Link>
                </li>
              ))}
              {session && (
                <>
                  <li><Link href={`${basePath}/profil`}>Profil Joki</Link></li>
                  <li><Link href={`${basePath}/riwayat`}>Riwayat Pembelian</Link></li>
                  <li><Link href={`${basePath}/chat`}>Chat Penjoki</Link></li>
                </>
              )}
              <div className="divider my-1"></div>
              <li>
                <Link href={backHref} title="Kembali ke BangBeliDM">← Kembali ke BangBeliDM</Link>
              </li>
              {dashboardUrl && (
                <li><a href={dashboardUrl} target="_blank" rel="noreferrer">Dashboard BangBeliDM</a></li>
              )}
              {session ? (
                <li><button onClick={handleLogout} className="text-error">Logout</button></li>
              ) : (
                <li><Link href={jokiLoginUrl(pathname)} className="text-primary font-bold">Login</Link></li>
              )}
            </ul>
          )}
        </div>
        <Link href={basePath} className="btn btn-ghost text-xl font-bold tracking-wider text-primary">
          ⚡ McGogoy <span className="text-base-content/80 text-sm ml-1 hidden sm:inline">MCGG</span>
        </Link>
      </div>
      <div className="navbar-center hidden lg:flex">
        <ul className="menu menu-horizontal px-1 gap-2">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className={`rounded-xl ${isActive(link.href) ? 'bg-primary/10 text-primary font-semibold' : 'hover:bg-base-200'}`}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="navbar-end gap-2">
        <Link href={backHref} className="btn btn-ghost btn-sm hidden sm:flex text-base-content/70 hover:text-base-content">
          ← BangBeliDM
        </Link>
        
        {status === 'loading' ? (
          <div className="skeleton w-10 h-10 rounded-full"></div>
        ) : session ? (
          <div className="dropdown dropdown-end" ref={dropdownRef}>
            <div tabIndex={0} role="button" className="btn btn-ghost btn-circle avatar border border-base-200" onClick={() => setDropdownOpen(!dropdownOpen)}>
              <div className="w-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-lg">
                {(session.user?.name || 'U')[0].toUpperCase()}
              </div>
            </div>
            {dropdownOpen && (
              <ul tabIndex={0} className="mt-3 z-[1] p-3 shadow-xl menu menu-sm dropdown-content bg-base-100 rounded-2xl w-64 border border-base-200">
                <li className="px-4 py-2 border-b border-base-200 mb-2">
                  <span className="font-bold text-base block">{session.user?.name}</span>
                  <span className="text-xs text-base-content/60 block truncate">{session.user?.email}</span>
                </li>
                <li><Link href={`${basePath}/profil`} className="rounded-xl py-2">👤 Dashboard Profil</Link></li>
                <li><Link href={`${basePath}/riwayat`} className="rounded-xl py-2">📋 Riwayat Pembelian</Link></li>
                <li><Link href={`${basePath}/chat`} className="rounded-xl py-2">💬 Chat Penjoki</Link></li>
                {dashboardUrl ? (
                  <li><a href={dashboardUrl} target="_blank" rel="noreferrer" className="rounded-xl py-2">🏪 Dashboard BangBeliDM</a></li>
                ) : (
                  <li><Link href="/dashboard" target="_blank" rel="noreferrer" className="rounded-xl py-2">🏪 Dashboard BangBeliDM</Link></li>
                )}
                <li className="mt-2"><button onClick={handleLogout} className="btn btn-error btn-sm btn-outline rounded-xl mt-2 w-full">Logout</button></li>
              </ul>
            )}
          </div>
        ) : (
          <Link href={jokiLoginUrl(pathname)} className="btn btn-primary btn-sm rounded-xl px-6">
            Login
          </Link>
        )}
      </div>
    </div>
  );
}
