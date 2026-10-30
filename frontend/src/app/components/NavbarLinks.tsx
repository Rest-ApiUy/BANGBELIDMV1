"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavbarLinks({ isMobile = false }: { isMobile?: boolean }) {
  const pathname = usePathname();

  const isActive = (path: string) => {
    if (path === "/" && pathname !== "/") return false;
    if (path !== "/" && pathname.startsWith(path)) return true;
    return pathname === path;
  };

  const getLinkClass = (path: string) => {
    const base = `flex items-center gap-2 transition-colors duration-300 ${isMobile ? 'h-10 px-4 w-full rounded hover:bg-gray-800' : 'h-12'}`;
    const active = isActive(path) 
      ? (isMobile ? "text-primary font-bold bg-gray-800/50" : "text-primary font-medium border-b-2 border-primary")
      : "text-gray-300 hover:text-primary";
    return `${base} ${active}`;
  };

  return (
    <nav className={`flex ${isMobile ? 'flex-col items-stretch gap-1 w-full' : 'items-center gap-6'}`}>
      <Link href="/" className={getLinkClass("/")}>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>
        Topup
      </Link>
      <Link href="/cek-transaksi" className={getLinkClass("/cek-transaksi")}>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
        Cek Transaksi
      </Link>
      <Link href="/leaderboard" className={getLinkClass("/leaderboard")}>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg>
        Leaderboard
      </Link>
      <Link href="/artikel" className={getLinkClass("/artikel")}>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9.5a2 2 0 00-2-2h-2"></path></svg>
        Artikel
      </Link>
      <Link href="/kalkulator" className={getLinkClass("/kalkulator")}>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>
        Kalkulator
      </Link>
    </nav>
  );
}
