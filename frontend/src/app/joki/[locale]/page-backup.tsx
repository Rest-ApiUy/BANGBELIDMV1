'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import ModernJokiNavbar from './components/ModernJokiNavbar';
import GamingHeroSection from './components/GamingHeroSection';
import ModernPackageCards from './components/ModernPackageCards';
import ModernHowItWorks from './components/ModernHowItWorks';
import JokiFooter from './components/JokiFooter';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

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

export default function JokiLandingPage() {
  const params = useParams();
  const locale = (params?.locale as string) || 'id-id';
  const [packages, setPackages] = useState<Record<string, JokiPackage[]>>({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Rank');
  const [statsData, setStatsData] = useState({ sukses: 0, rating: 0 });
  const [waAdmin, setWaAdmin] = useState('6285123456789');
  const [apiError, setApiError] = useState(false);
  const [packagesError, setPackagesError] = useState(false);
  const [statsLoaded, setStatsLoaded] = useState(false);

  const formatWhatsAppNumber = (num: string) => {
    const digits = num.replace(/\D/g, '');
    if (digits.startsWith('0')) {
      return '62' + digits.substring(1);
    }
    return digits.startsWith('62') ? digits : '62' + digits;
  };

  const loadPackages = async () => {
    try {
      setLoading(true);
      setApiError(false);
      setPackagesError(false);
      const response = await fetch(`${API_URL}/joki/packages`);
      if (!response.ok) throw new Error(`Packages API returned ${response.status}`);
      const data = await response.json();
      if (data.status !== 'success' || !data.data || typeof data.data !== 'object') {
        throw new Error('Packages API returned an invalid payload');
      }
      setPackages(data.data);
      setActiveTab(current => current in data.data ? current : Object.keys(data.data)[0] || 'Rank');
    } catch {
      setApiError(true);
      setPackagesError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadStats = async () => {
      try {
        const response = await fetch(`${API_URL}/joki/stats`);
        if (!response.ok) throw new Error(`Stats API returned ${response.status}`);
        const data = await response.json();
        if (data.status !== 'success' || !data.data) throw new Error('Stats API returned an invalid payload');
        setStatsData({ sukses: Number(data.data.sukses) || 0, rating: Number(data.data.rating) || 0 });
      } catch {
        setApiError(true);
      } finally {
        setStatsLoaded(true);
      }
    };

    const loadSettings = async () => {
      try {
        const response = await fetch(`${API_URL}/settings`);
        if (!response.ok) throw new Error(`Settings API returned ${response.status}`);
        const data = await response.json();
        if (data.status === 'success' && data.data.wa_admin) setWaAdmin(formatWhatsAppNumber(data.data.wa_admin));
      } catch {
        setApiError(true);
      }
    };

    void loadPackages();
    void loadStats();
    void loadSettings();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Modern Navbar */}
      <ModernJokiNavbar />

      {/* Gaming Hero Section with Stats */}
      <GamingHeroSection 
        locale={locale}
        stats={statsData}
        statsLoaded={statsLoaded}
      />

      {/* Modern Package Cards */}
      <ModernPackageCards
        packages={packages}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        loading={loading}
        apiError={apiError}
        packagesError={packagesError}
        locale={locale}
        waAdmin={waAdmin}
        onRetry={loadPackages}
      />

      {/* Modern How It Works */}
      <ModernHowItWorks />

      {/* Testimonial Section */}
      <section className="relative py-20 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl sm:text-5xl font-black mb-4">
              <span className="bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                Testimoni{' '}
              </span>
              <span className="bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent">
                Pelanggan
              </span>
            </h2>
            <p className="text-slate-400 text-lg">
              Apa kata mereka yang sudah menggunakan jasa kami?
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { name: 'Rizky', rank: 'Mythic Glory', star: 5, text: '"Rank Mythic naik dalam 2 hari, worker-nya pro banget! Sangat direkomendasikan buat yang stuck di Legend."' },
              { name: 'Bagas', rank: 'Mythic Immortal', star: 5, text: '"Awalnya ragu, tapi ternyata akun aman dan pengerjaan super cepat. Topcer McGogoy!"' },
              { name: 'Putri', rank: 'Mythic', star: 5, text: '"Pelayanan ramah, admin responsif, dan yang paling penting harga pas di kantong pelajar."' },
              { name: 'Fikri', rank: 'Legend I', star: 5, text: '"Joki pass mingguan selesai dalam hitungan jam. Gak nyesel langganan di sini."' },
              { name: 'Andi', rank: 'Mythic Honor', star: 5, text: '"Mantap, winstreak terus sampai Mythic Honor. Worker beneran paham meta terbaru Magic Chess."' },
              { name: 'Dimas', rank: 'Epic I', star: 5, text: '"Murah dan terpercaya. Akun balik dengan selamat tanpa minus credit score."' },
            ].map((t, i) => (
              <div
                key={i}
                className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-800/90 backdrop-blur-sm border border-slate-700/50 p-6 hover:border-violet-500/30 transition-all duration-300 hover:scale-105"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-violet-600/0 to-purple-600/0 group-hover:from-violet-600/5 group-hover:to-purple-600/5 transition-all duration-300" />
                
                <div className="relative">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center text-xl font-bold shadow-lg shadow-violet-500/30">
                      {t.name[0]}
                    </div>
                    <div>
                      <div className="font-bold text-white">{t.name}</div>
                      <div className="text-xs text-amber-400">{t.rank}</div>
                    </div>
                  </div>
                  <div className="flex gap-0.5 mb-3">
                    {Array.from({ length: t.star }).map((_, i) => (
                      <span key={i} className="text-amber-400">★</span>
                    ))}
                  </div>
                  <p className="text-slate-300 text-sm leading-relaxed italic">
                    {t.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="relative py-20 bg-slate-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-violet-600 to-purple-600 rounded-3xl blur-2xl opacity-20" />
            <div className="relative bg-gradient-to-br from-slate-900/90 to-slate-800/90 backdrop-blur-xl border border-violet-500/20 rounded-3xl p-12">
              <h2 className="text-4xl sm:text-5xl font-black mb-4">
                <span className="bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                  Siap Naik Rank{' '}
                </span>
                <span className="bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent">
                  Sekarang?
                </span>
              </h2>
              <p className="text-slate-400 text-lg mb-8 max-w-2xl mx-auto">
                Ratusan player sudah membuktikan layanan profesional McGogoy. Giliran kamu!
              </p>
              <a
                href="#paket"
                className="inline-flex items-center gap-2 px-10 py-5 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 text-white text-lg font-bold shadow-2xl shadow-violet-500/50 hover:shadow-violet-500/70 transition-all duration-300 hover:scale-105"
              >
                ⚡ Mulai Order Joki
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <JokiFooter />
    </div>
  );
}
