'use client';
import Link from 'next/link';
import { Sparkles, Shield, Clock, Star, Zap, Trophy, Users, ChevronRight } from 'lucide-react';

interface GamingHeroSectionProps {
  locale: string;
  stats: {
    sukses: number;
    rating: number;
  };
  statsLoaded: boolean;
}

export default function GamingHeroSection({ locale, stats, statsLoaded }: GamingHeroSectionProps) {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Animated Background with Multiple Gradients */}
      <div className="absolute inset-0 bg-slate-950">
        {/* Primary purple glow */}
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-violet-600/30 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute top-1/3 right-1/4 w-[400px] h-[400px] bg-purple-600/25 rounded-full blur-[100px] animate-pulse delay-1000" />
        <div className="absolute bottom-1/4 left-1/3 w-[350px] h-[350px] bg-fuchsia-600/20 rounded-full blur-[90px] animate-pulse delay-2000" />
        {/* Gold accent glow */}
        <div className="absolute bottom-0 right-1/3 w-[300px] h-[300px] bg-amber-500/15 rounded-full blur-[80px] animate-pulse delay-500" />
      </div>

      {/* Animated Grid Pattern Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(139,92,246,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(139,92,246,0.04)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,black,transparent)]" />

      {/* Floating particles effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/6 w-2 h-2 bg-violet-400/40 rounded-full animate-float" />
        <div className="absolute top-1/3 right-1/5 w-3 h-3 bg-purple-400/30 rounded-full animate-float-delayed" />
        <div className="absolute bottom-1/3 left-2/5 w-2 h-2 bg-fuchsia-400/40 rounded-full animate-float" />
        <div className="absolute top-2/3 right-1/6 w-2.5 h-2.5 bg-amber-400/30 rounded-full animate-float-delayed" />
      </div>

      {/* Content Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          {/* Collaboration Badge - Glassmorphism */}
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-violet-500/10 to-purple-500/10 border border-violet-500/30 backdrop-blur-xl mb-10 animate-in fade-in slide-in-from-top duration-700">
            <Sparkles className="w-4 h-4 text-violet-400" />
            <span className="text-sm font-semibold text-violet-300">
              Kolaborasi Resmi McGogoy × BangBeliDM
            </span>
          </div>

          {/* Main Heading - Dynamic Typography */}
          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black mb-8 leading-tight animate-in fade-in slide-in-from-bottom duration-700 delay-150">
            <span className="block bg-gradient-to-r from-white via-violet-100 to-purple-100 bg-clip-text text-transparent mb-2">
              Boost Rank
            </span>
            <span className="relative inline-block mb-2">
              <span className="absolute -inset-2 bg-gradient-to-r from-violet-600 to-purple-600 blur-3xl opacity-40" />
              <span className="relative bg-gradient-to-r from-violet-400 via-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
                Magic Chess
              </span>
            </span>
            <span className="block bg-gradient-to-r from-slate-300 to-slate-400 bg-clip-text text-transparent text-4xl sm:text-5xl md:text-6xl">
              Bersama Pro Player
            </span>
          </h1>

          {/* Description - Better readability */}
          <p className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto mb-12 leading-relaxed animate-in fade-in slide-in-from-bottom duration-700 delay-300">
            Tim profesional McGogoy siap menaikkan rank MCGG kamu dengan{' '}
            <span className="text-violet-400 font-bold">cepat, aman, dan terpercaya</span>.
            <br />
            <span className="text-amber-400 font-semibold">Garansi naik atau uang kembali!</span>
          </p>

          {/* CTA Buttons - Enhanced design */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16 animate-in fade-in slide-in-from-bottom duration-700 delay-500">
            <a
              href="#paket"
              className="group relative px-8 py-4 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 text-white font-bold text-lg shadow-2xl shadow-violet-500/50 hover:shadow-violet-500/70 transition-all duration-300 hover:scale-105 flex items-center gap-3 overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-violet-500 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <Zap className="w-5 h-5 relative z-10" />
              <span className="relative z-10">Lihat Paket Sekarang</span>
              <ChevronRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" />
            </a>
            <Link
              href={`/joki/${locale}/cek-order`}
              className="group px-8 py-4 rounded-2xl bg-slate-800/50 backdrop-blur-xl border border-slate-700 hover:border-violet-500/50 text-white font-semibold text-lg transition-all duration-300 hover:bg-slate-800 flex items-center gap-3"
            >
              <Shield className="w-5 h-5 text-violet-400" />
              <span>Cek Status Pesanan</span>
            </Link>
          </div>
        </div>

        {/* Glassmorphic Stats Grid - Bento style */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom duration-700 delay-700">
          {/* Stat 1 - Pesanan Selesai */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900/80 to-slate-800/80 backdrop-blur-xl border border-violet-500/20 p-6 hover:border-violet-500/50 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-violet-500/20">
            <div className="absolute inset-0 bg-gradient-to-br from-violet-600/5 to-purple-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative">
              <div className="flex justify-center mb-4">
                <div className="p-3.5 rounded-2xl bg-gradient-to-br from-violet-500/20 to-purple-500/20 border border-violet-500/30 group-hover:scale-110 transition-transform duration-300">
                  <Trophy className="w-7 h-7 text-violet-400" />
                </div>
              </div>
              <div className="text-4xl font-black text-transparent bg-gradient-to-br from-violet-400 to-purple-400 bg-clip-text mb-2">
                {statsLoaded ? (stats.sukses > 0 ? `${stats.sukses}+` : '0+') : '—'}
              </div>
              <div className="text-sm font-semibold text-slate-400">
                Pesanan Selesai
              </div>
            </div>
          </div>

          {/* Stat 2 - Garansi */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900/80 to-slate-800/80 backdrop-blur-xl border border-emerald-500/20 p-6 hover:border-emerald-500/50 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-emerald-500/20">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-600/5 to-green-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative">
              <div className="flex justify-center mb-4">
                <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-green-500/20 border border-emerald-500/30 group-hover:scale-110 transition-transform duration-300">
                  <Shield className="w-7 h-7 text-emerald-400" />
                </div>
              </div>
              <div className="text-4xl font-black text-transparent bg-gradient-to-br from-emerald-400 to-green-400 bg-clip-text mb-2">
                100%
              </div>
              <div className="text-sm font-semibold text-slate-400">
                Garansi Naik
              </div>
            </div>
          </div>

          {/* Stat 3 - Layanan 24/7 */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900/80 to-slate-800/80 backdrop-blur-xl border border-amber-500/20 p-6 hover:border-amber-500/50 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-amber-500/20">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-600/5 to-yellow-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative">
              <div className="flex justify-center mb-4">
                <div className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-500/20 to-yellow-500/20 border border-amber-500/30 group-hover:scale-110 transition-transform duration-300">
                  <Clock className="w-7 h-7 text-amber-400" />
                </div>
              </div>
              <div className="text-4xl font-black text-transparent bg-gradient-to-br from-amber-400 to-yellow-400 bg-clip-text mb-2">
                24/7
              </div>
              <div className="text-sm font-semibold text-slate-400">
                Layanan Aktif
              </div>
            </div>
          </div>

          {/* Stat 4 - Rating */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900/80 to-slate-800/80 backdrop-blur-xl border border-pink-500/20 p-6 hover:border-pink-500/50 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-pink-500/20">
            <div className="absolute inset-0 bg-gradient-to-br from-pink-600/5 to-rose-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative">
              <div className="flex justify-center mb-4">
                <div className="p-3.5 rounded-2xl bg-gradient-to-br from-pink-500/20 to-rose-500/20 border border-pink-500/30 group-hover:scale-110 transition-transform duration-300">
                  <Star className="w-7 h-7 text-pink-400 fill-current" />
                </div>
              </div>
              <div className="text-4xl font-black text-transparent bg-gradient-to-br from-pink-400 to-rose-400 bg-clip-text mb-2">
                {statsLoaded ? (stats.rating > 0 ? stats.rating.toFixed(1) : '—') : '—'}
              </div>
              <div className="text-sm font-semibold text-slate-400">
                Rating Customer
              </div>
            </div>
          </div>
        </div>

        {/* Trust Indicators */}
        <div className="mt-16 text-center animate-in fade-in slide-in-from-bottom duration-700 delay-1000">
          <p className="text-sm text-slate-500 mb-4">Dipercaya oleh ratusan gamers Indonesia</p>
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <div className="flex -space-x-2">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-purple-500 border-2 border-slate-950 flex items-center justify-center text-xs font-bold"
                  style={{ zIndex: 5 - i }}
                >
                  {String.fromCharCode(65 + i)}
                </div>
              ))}
            </div>
            <div className="flex items-center gap-1 text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Gradient Fade */}
      <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-slate-950 to-transparent pointer-events-none" />
    </section>
  );
}
