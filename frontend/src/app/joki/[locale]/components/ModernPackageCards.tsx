'use client';
import Link from 'next/link';
import { Zap, Clock, Star, AlertCircle, RefreshCw, Check, TrendingUp } from 'lucide-react';

interface JokiPackage {
  id: number;
  tipe: string;
  nama_paket: string;
  deskripsi: string;
  dari_rank: string;
  ke_rank: string;
  jumlah_bintang: number;
  harga: number;
  estimasi_hari: number;
}

interface ModernPackageCardsProps {
  packages: Record<string, JokiPackage[]>;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  loading: boolean;
  apiError: boolean;
  packagesError: boolean;
  locale: string;
  waAdmin: string;
  onRetry?: () => void;
}

function formatRupiah(n: number) {
  return new Intl.NumberFormat('id-ID', { 
    style: 'currency', 
    currency: 'IDR', 
    maximumFractionDigits: 0 
  }).format(n);
}

function formatWhatsAppNumber(num: string) {
  const digits = num.replace(/\D/g, '');
  if (digits.startsWith('0')) {
    return '62' + digits.substring(1);
  }
  return digits.startsWith('62') ? digits : '62' + digits;
}

export default function ModernPackageCards({
  packages,
  activeTab,
  setActiveTab,
  loading,
  apiError,
  packagesError,
  locale,
  waAdmin,
  onRetry,
}: ModernPackageCardsProps) {
  const tabs = Object.keys(packages);
  const displayPackages = packages[activeTab] || [];

  // Tentukan paket mana yang "Popular" (contoh: paket dengan harga menengah)
  const getPopularIndex = (pkgs: JokiPackage[]) => {
    if (pkgs.length <= 2) return -1;
    return Math.floor(pkgs.length / 2);
  };

  const popularIndex = getPopularIndex(displayPackages);

  return (
    <section className="relative py-24 bg-slate-950" id="paket">
      {/* Subtle background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-900/50 to-slate-950" />
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 backdrop-blur-sm mb-6">
            <TrendingUp className="w-4 h-4 text-violet-400" />
            <span className="text-sm font-semibold text-violet-300">Paket Joki Terbaik</span>
          </div>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black mb-6">
            <span className="bg-gradient-to-r from-white via-slate-100 to-slate-200 bg-clip-text text-transparent">
              Pilih{' '}
            </span>
            <span className="bg-gradient-to-r from-violet-400 via-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
              Paket Joki
            </span>
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed">
            Semua paket dikerjakan oleh tim internal McGogoy yang berpengalaman. 
            <span className="text-amber-400 font-semibold"> Garansi 100% naik rank!</span>
          </p>
        </div>

        {/* Tabs - Enhanced Design */}
        {tabs.length > 1 && (
          <div className="flex justify-center gap-3 mb-12 flex-wrap">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`relative px-6 py-3 rounded-2xl font-bold transition-all duration-300 ${
                  activeTab === tab
                    ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-2xl shadow-violet-500/40 scale-105'
                    : 'bg-slate-800/60 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-700/50 hover:border-violet-500/50'
                }`}
              >
                <span className="flex items-center gap-2">
                  {tab}
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    activeTab === tab 
                      ? 'bg-white/20 text-white' 
                      : 'bg-slate-700/50 text-slate-500'
                  }`}>
                    {packages[tab]?.length ?? 0}
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Error State - Improved Design */}
        {apiError && (
          <div className="max-w-2xl mx-auto mb-12">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-red-900/20 to-rose-900/20 backdrop-blur-xl border border-red-500/30 p-8">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="flex-shrink-0">
                  <div className="p-4 rounded-2xl bg-red-500/20 border border-red-500/30">
                    <AlertCircle className="w-8 h-8 text-red-400" />
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-red-300 mb-2">
                    Layanan Sedang Mengalami Gangguan
                  </h3>
                  <p className="text-red-200/80 text-sm mb-4">
                    Maaf, kami sedang mengalami masalah teknis. Silakan coba lagi atau hubungi admin WhatsApp.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {onRetry && (
                      <button
                        onClick={onRetry}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-300 font-semibold transition-all duration-200"
                      >
                        <RefreshCw className="w-4 h-4" />
                        Coba Lagi
                      </button>
                    )}
                    <a
                      href={`https://wa.me/${formatWhatsAppNumber(waAdmin)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold shadow-lg shadow-green-500/30 hover:shadow-green-500/50 transition-all duration-200 hover:scale-105"
                    >
                      💬 Hubungi WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Loading Skeleton - Improved */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="rounded-3xl bg-gradient-to-br from-slate-900/50 to-slate-800/50 border border-slate-700/50 p-8 animate-pulse"
              >
                <div className="h-6 bg-slate-700/50 rounded-xl w-1/3 mb-6" />
                <div className="h-10 bg-slate-700/50 rounded-xl w-2/3 mb-4" />
                <div className="h-4 bg-slate-700/50 rounded-xl w-full mb-3" />
                <div className="h-4 bg-slate-700/50 rounded-xl w-4/5 mb-8" />
                <div className="h-16 bg-violet-500/20 rounded-2xl mb-6" />
                <div className="h-14 bg-violet-500/30 rounded-2xl" />
              </div>
            ))}
          </div>
        )}

        {/* Empty State - Enhanced Design */}
        {!loading && !packagesError && displayPackages.length === 0 && (
          <div className="max-w-2xl mx-auto text-center py-20">
            <div className="relative inline-block mb-8">
              <div className="absolute -inset-6 bg-gradient-to-r from-violet-600/20 to-purple-600/20 rounded-full blur-3xl" />
              <div className="relative text-8xl">🎮</div>
            </div>
            <h3 className="text-3xl font-black text-white mb-4">
              Paket Segera Hadir
            </h3>
            <p className="text-slate-400 text-lg mb-10 max-w-md mx-auto">
              Admin McGogoy sedang menyiapkan paket terbaik untuk kamu.
              Hubungi kami via WhatsApp untuk info lebih lanjut.
            </p>
            <a
              href={`https://wa.me/${formatWhatsAppNumber(waAdmin)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold shadow-2xl shadow-green-500/40 hover:shadow-green-500/60 transition-all duration-300 hover:scale-105"
            >
              💬 Hubungi WhatsApp
            </a>
          </div>
        )}

        {/* Package Cards Grid - Enhanced Bento Style */}
        {!loading && displayPackages.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayPackages.map((pkg, index) => {
              const isPopular = index === popularIndex;
              
              return (
                <div
                  key={pkg.id}
                  className={`group relative overflow-hidden rounded-3xl transition-all duration-500 ${
                    isPopular
                      ? 'bg-gradient-to-br from-violet-900/40 via-purple-900/30 to-fuchsia-900/40 border-2 border-violet-500/50 shadow-2xl shadow-violet-500/20'
                      : 'bg-gradient-to-br from-slate-900/80 to-slate-800/80 border border-slate-700/50 hover:border-violet-500/50'
                  }`}
                >
                  {/* Animated top gradient line */}
                  <div className={`absolute top-0 left-0 right-0 h-1.5 transition-opacity duration-300 ${
                    isPopular 
                      ? 'bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 opacity-100' 
                      : 'bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 opacity-0 group-hover:opacity-100'
                  }`} />

                  {/* Popular Badge */}
                  {isPopular && (
                    <div className="absolute top-6 right-6 z-10">
                      <div className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold shadow-lg shadow-amber-500/40">
                        <Star className="w-4 h-4 fill-current" />
                        POPULAR
                      </div>
                    </div>
                  )}

                  <div className="p-8">
                    {/* Package Type Badge */}
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-xl bg-violet-500/20 border border-violet-500/30 text-violet-300 text-xs font-bold uppercase tracking-wider mb-6">
                      {pkg.tipe}
                    </div>

                    {/* Package Name */}
                    <h3 className="text-2xl lg:text-3xl font-black text-white mb-4">
                      {pkg.nama_paket}
                    </h3>

                    {/* Description */}
                    {pkg.deskripsi && (
                      <p className="text-slate-400 text-sm mb-6 line-clamp-2 leading-relaxed">
                        {pkg.deskripsi}
                      </p>
                    )}

                    {/* Features List */}
                    <div className="space-y-3 mb-8">
                      {pkg.jumlah_bintang > 0 && (
                        <div className="flex items-center gap-3">
                          <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                            <Star className="w-5 h-5 text-amber-400 fill-current" />
                          </div>
                          <div className="flex-1">
                            <span className="text-white font-semibold">{pkg.jumlah_bintang} Bintang</span>
                            {pkg.dari_rank && pkg.ke_rank && (
                              <span className="text-slate-500 text-sm ml-2">
                                ({pkg.dari_rank} → {pkg.ke_rank})
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                      <div className="flex items-center gap-3">
                        <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                          <Clock className="w-5 h-5 text-violet-400" />
                        </div>
                        <div className="flex-1">
                          <span className="text-white font-semibold">Estimasi {pkg.estimasi_hari} hari</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                          <Check className="w-5 h-5 text-emerald-400" />
                        </div>
                        <div className="flex-1">
                          <span className="text-white font-semibold">Garansi 100% naik</span>
                        </div>
                      </div>
                    </div>

                    {/* Price Section */}
                    <div className="mb-8 pb-8 border-t border-slate-700/30 pt-6">
                      <div className="flex items-baseline gap-2">
                        <div className="text-4xl font-black">
                          <span className="bg-gradient-to-r from-violet-400 via-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
                            {formatRupiah(pkg.harga)}
                          </span>
                        </div>
                      </div>
                      <div className="text-xs text-slate-500 font-medium mt-2">
                        per paket
                      </div>
                    </div>

                    {/* CTA Button */}
                    <Link
                      href={`/joki/${locale}/order?package=${pkg.id}`}
                      className={`group flex items-center justify-center gap-2 w-full text-center px-6 py-4 rounded-2xl font-bold text-lg transition-all duration-300 ${
                        isPopular
                          ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-xl shadow-violet-500/40 hover:shadow-violet-500/60 hover:scale-105'
                          : 'bg-slate-800 text-white border border-slate-700 hover:bg-slate-700 hover:border-violet-500/50'
                      }`}
                    >
                      <Zap className="w-5 h-5" />
                      Pesan Sekarang
                    </Link>
                  </div>

                  {/* Hover Glow Effect */}
                  <div className="absolute inset-0 bg-gradient-to-br from-violet-600/0 to-purple-600/0 group-hover:from-violet-600/5 group-hover:to-purple-600/5 transition-all duration-500 pointer-events-none" />
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom CTA */}
        {!loading && displayPackages.length > 0 && (
          <div className="mt-16 text-center">
            <p className="text-slate-400 mb-6">
              Punya pertanyaan? Hubungi kami via WhatsApp untuk konsultasi gratis
            </p>
            <a
              href={`https://wa.me/${formatWhatsAppNumber(waAdmin)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold shadow-xl shadow-green-500/30 hover:shadow-green-500/50 transition-all duration-300 hover:scale-105"
            >
              💬 Chat WhatsApp
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
