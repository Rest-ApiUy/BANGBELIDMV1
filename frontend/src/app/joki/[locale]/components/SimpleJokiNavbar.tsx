'use client';
import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { Sparkles, Menu, X, User, LogOut, Package, HelpCircle, Search } from 'lucide-react';

interface SimpleJokiNavbarProps {
  locale: string;
}

export default function SimpleJokiNavbar({ locale }: SimpleJokiNavbarProps) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const basePath = `/joki/${locale}`;

  const handleLogout = async () => {
    try {
      const token = session?.user?.accessToken;
      if (token) {
        await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'}/auth/logout`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' },
        });
      }
    } catch {}
    await signOut({ callbackUrl: '/' });
  };

  const isActive = (path: string) => pathname === path;

  const links = [
    { href: `${basePath}#paket`, label: 'Paket', icon: Package },
    { href: `${basePath}/order`, label: 'Order', icon: Sparkles },
    { href: `${basePath}/cek-order`, label: 'Cek Order', icon: Search },
    { href: `${basePath}/faq`, label: 'FAQ', icon: HelpCircle },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-950/80 backdrop-blur-2xl border-b border-slate-800/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo - Enhanced */}
          <Link href={basePath} className="flex items-center gap-2 group">
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-violet-600 to-purple-600 rounded-lg blur opacity-60 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative px-4 py-2 bg-gradient-to-br from-violet-600 to-purple-600 rounded-lg">
                <span className="text-white font-black text-xl">McGogoy</span>
              </div>
            </div>
          </Link>

          {/* Desktop Links - Modern Style */}
          <div className="hidden md:flex items-center gap-1">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold transition-all duration-300 ${
                    isActive(link.href) 
                      ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50 border border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Right Section - Enhanced */}
          <div className="flex items-center gap-3">
            {session ? (
              <>
                {/* User Profile Button */}
                <Link
                  href={`${basePath}/profil`}
                  className="hidden md:flex items-center gap-3 px-5 py-2.5 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:border-violet-500/50 transition-all duration-300"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-sm font-semibold text-slate-300">
                    {session.user?.name}
                  </span>
                </Link>
                
                {/* Logout Button */}
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/30 transition-all duration-300"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline text-sm font-semibold">Logout</span>
                </button>
              </>
            ) : (
              <Link
                href={`/auth/login?callbackUrl=${pathname}`}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-bold shadow-lg shadow-violet-500/30 hover:shadow-violet-500/50 transition-all duration-300 hover:scale-105"
              >
                <User className="w-4 h-4" />
                Login
              </Link>
            )}

            {/* Mobile Menu Button - Enhanced */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-3 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:border-violet-500/50 text-slate-400 hover:text-white transition-all duration-300"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu - Glassmorphism Design */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-slate-900/95 backdrop-blur-2xl border-b border-slate-800/50 shadow-2xl">
            <div className="px-4 py-6 space-y-2">
              {links.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-5 py-4 rounded-xl font-semibold transition-all duration-300 ${
                      isActive(link.href)
                        ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/50 border border-transparent'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {link.label}
                  </Link>
                );
              })}
              
              {session && (
                <>
                  <div className="h-px bg-slate-800 my-4" />
                  <Link
                    href={`${basePath}/profil`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-5 py-4 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/50 transition-all duration-300"
                  >
                    <User className="w-5 h-5" />
                    Profil
                  </Link>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleLogout();
                    }}
                    className="w-full flex items-center gap-3 px-5 py-4 rounded-xl text-red-400 hover:bg-red-500/10 transition-all duration-300"
                  >
                    <LogOut className="w-5 h-5" />
                    Logout
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
