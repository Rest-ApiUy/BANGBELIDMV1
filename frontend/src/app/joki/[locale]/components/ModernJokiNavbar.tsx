'use client';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useParams, usePathname } from 'next/navigation';
import {
  Menu,
  X,
  Home,
  Package,
  ShoppingCart,
  Search,
  HelpCircle,
  User,
  History,
  MessageCircle,
  LogOut,
  ChevronDown,
} from 'lucide-react';
import {
  bangbelidmDashboardUrl,
  jokiLoginUrl,
  resolveBangbelidmOrigin,
} from '@/lib/bangbelidmLinks';

export default function ModernJokiNavbar() {
  const { data: session, status } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  
  const pathname = usePathname();
  const params = useParams();
  const locale = (params?.locale as string) || 'id-id';
  const basePath = `/joki/${locale}`;

  const [target, setTarget] = useState<string | null>(null);
  
  useEffect(() => {
    setTarget(resolveBangbelidmOrigin());
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
  }, [pathname]);

  // Handle scroll for navbar backdrop effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close user menu on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.user-menu-container')) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = useCallback(async () => {
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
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
      // continue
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
    { href: `${basePath}#paket`, label: 'Paket', icon: Package },
    { href: `${basePath}/order`, label: 'Order', icon: ShoppingCart },
    { href: `${basePath}/cek-order`, label: 'Cek Pesanan', icon: Search },
    { href: `${basePath}/faq`, label: 'FAQ', icon: HelpCircle },
  ];

  const backHref = target || '/';

  return (
    <>
      {/* Navbar */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-slate-950/90 backdrop-blur-xl border-b border-violet-500/20 shadow-lg shadow-violet-500/10'
            : 'bg-slate-950/50 backdrop-blur-md border-b border-violet-500/10'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link
              href={basePath}
              className="flex items-center gap-2 group"
            >
              <div className="relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-violet-600 to-purple-600 rounded-lg blur opacity-30 group-hover:opacity-60 transition duration-300" />
                <div className="relative flex items-center justify-center w-10 h-10 bg-gradient-to-br from-violet-600 to-purple-600 rounded-lg">
                  <span className="text-2xl">⚡</span>
                </div>
              </div>
              <div className="hidden sm:block">
                <span className="font-bold text-xl bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent">
                  McGogoy
                </span>
                <span className="ml-2 text-xs text-slate-400 font-medium">MCGG Pro</span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                      active
                        ? 'bg-violet-500/15 text-violet-300 shadow-lg shadow-violet-500/20'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {link.label}
                  </Link>
                );
              })}
            </div>

            {/* Right Section */}
            <div className="flex items-center gap-3">
              {/* Back to BangBeliDM */}
              <Link
                href={backHref}
                className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-violet-300 hover:bg-slate-800/50 border border-slate-700/50 hover:border-violet-500/30 transition-all duration-200"
              >
                <Home className="w-3.5 h-3.5" />
                BangBeliDM
              </Link>

              {/* User Section */}
              {status === 'loading' ? (
                <div className="w-10 h-10 rounded-full bg-slate-800 animate-pulse" />
              ) : session ? (
                <div className="relative user-menu-container">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl bg-gradient-to-br from-violet-600/20 to-purple-600/20 border border-violet-500/30 hover:border-violet-500/50 transition-all duration-200 group"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center text-sm font-bold shadow-lg shadow-violet-500/30">
                      {(session.user?.name || 'U')[0].toUpperCase()}
                    </div>
                    <span className="hidden md:block text-sm font-semibold text-slate-200 max-w-[100px] truncate">
                      {session.user?.name}
                    </span>
                    <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${userMenuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {/* User Dropdown */}
                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-64 bg-slate-900/95 backdrop-blur-xl border border-violet-500/20 rounded-2xl shadow-2xl shadow-violet-500/10 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                      {/* User Info */}
                      <div className="p-4 border-b border-slate-800">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center text-lg font-bold shadow-lg shadow-violet-500/30">
                            {(session.user?.name || 'U')[0].toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-white truncate">
                              {session.user?.name}
                            </p>
                            <p className="text-xs text-slate-400 truncate">
                              {session.user?.email}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Menu Items */}
                      <div className="p-2">
                        <Link
                          href={`${basePath}/profil`}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-violet-500/10 transition-all duration-200"
                        >
                          <User className="w-4 h-4" />
                          Profil Joki
                        </Link>
                        <Link
                          href={`${basePath}/riwayat`}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-violet-500/10 transition-all duration-200"
                        >
                          <History className="w-4 h-4" />
                          Riwayat Pembelian
                        </Link>
                        <Link
                          href={`${basePath}/chat`}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-violet-500/10 transition-all duration-200"
                        >
                          <MessageCircle className="w-4 h-4" />
                          Chat Penjoki
                        </Link>
                        {bangbelidmDashboardUrl() && (
                          <a
                            href={bangbelidmDashboardUrl() ?? undefined}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-violet-500/10 transition-all duration-200"
                          >
                            <Home className="w-4 h-4" />
                            Dashboard BangBeliDM
                          </a>
                        )}
                      </div>

                      {/* Logout */}
                      <div className="p-2 border-t border-slate-800">
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all duration-200"
                        >
                          <LogOut className="w-4 h-4" />
                          Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href={jokiLoginUrl(pathname)}
                  className="px-6 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-semibold hover:from-violet-500 hover:to-purple-500 shadow-lg shadow-violet-500/30 hover:shadow-violet-500/50 transition-all duration-200"
                >
                  Login
                </Link>
              )}

              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/50 transition-all duration-200"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
          <div className="fixed top-16 left-0 right-0 bg-slate-950/98 backdrop-blur-xl border-b border-violet-500/20 shadow-2xl shadow-violet-500/10 animate-in slide-in-from-top duration-300">
            <div className="max-h-[calc(100vh-4rem)] overflow-y-auto p-4 space-y-2">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                      active
                        ? 'bg-violet-500/15 text-violet-300 shadow-lg shadow-violet-500/10'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {link.label}
                  </Link>
                );
              })}

              {session && (
                <>
                  <div className="h-px bg-slate-800 my-2" />
                  <Link
                    href={`${basePath}/profil`}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/50 transition-all duration-200"
                  >
                    <User className="w-5 h-5" />
                    Profil Joki
                  </Link>
                  <Link
                    href={`${basePath}/riwayat`}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/50 transition-all duration-200"
                  >
                    <History className="w-5 h-5" />
                    Riwayat Pembelian
                  </Link>
                  <Link
                    href={`${basePath}/chat`}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/50 transition-all duration-200"
                  >
                    <MessageCircle className="w-5 h-5" />
                    Chat Penjoki
                  </Link>
                </>
              )}

              <div className="h-px bg-slate-800 my-2" />
              <Link
                href={backHref}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/50 transition-all duration-200"
              >
                <Home className="w-5 h-5" />
                Kembali ke BangBeliDM
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
