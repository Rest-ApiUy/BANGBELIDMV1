'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import GamingHeroSection from './components/GamingHeroSection';
import ModernPackageCards from './components/ModernPackageCards';
import SimpleJokiNavbar from './components/SimpleJokiNavbar';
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
  const [stats, setStats] = useState({ sukses: 0, rating: 0 });
  const [statsLoaded, setStatsLoaded] = useState(false);
  const [waAdmin, setWaAdmin] = useState('62895391651835');
  const [apiError, setApiError] = useState(false);
  const [packagesError, setPackagesError] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        // Load packages
        const pkgResponse = await fetch(`${API_URL}/joki/packages`);
        if (!pkgResponse.ok) throw new Error('Failed');
        const pkgData = await pkgResponse.json();
        if (pkgData.status === 'success' && pkgData.data) {
          setPackages(pkgData.data);
          setActiveTab(current => current in pkgData.data ? current : Object.keys(pkgData.data)[0] || 'Rank');
          setPackagesError(false);
        }
      } catch (err) {
        console.error('Failed to load packages, using mock data:', err);
        // Fallback ke mock data untuk development
        const mockData = {
          'Rank': [
            {
              id: 1,
              tipe: 'Rank',
              nama_paket: 'Epic → Legend',
              deskripsi: 'Boost dari Epic ke Legend dengan cepat dan aman',
              dari_rank: 'Epic',
              ke_rank: 'Legend',
              jumlah_bintang: 5,
              harga: 50000,
              estimasi_hari: 2
            },
            {
              id: 2,
              tipe: 'Rank',
              nama_paket: 'Legend → Mythic',
              deskripsi: 'Naik ke Mythic bersama pro player McGogoy',
              dari_rank: 'Legend',
              ke_rank: 'Mythic',
              jumlah_bintang: 5,
              harga: 75000,
              estimasi_hari: 3
            },
            {
              id: 3,
              tipe: 'Rank',
              nama_paket: 'Mythic → Mythic Glory',
              deskripsi: 'Push rank tertinggi dengan garansi 100%',
              dari_rank: 'Mythic',
              ke_rank: 'Mythic Glory',
              jumlah_bintang: 10,
              harga: 150000,
              estimasi_hari: 5
            }
          ],
          'Pass Mingguan': [
            {
              id: 4,
              tipe: 'Pass Mingguan',
              nama_paket: 'Pass Mingguan Basic',
              deskripsi: 'Selesaikan semua misi pass mingguan',
              dari_rank: '',
              ke_rank: '',
              jumlah_bintang: 0,
              harga: 25000,
              estimasi_hari: 1
            },
            {
              id: 5,
              tipe: 'Pass Mingguan',
              nama_paket: 'Pass Mingguan Premium',
              deskripsi: 'Pass mingguan + bonus chest',
              dari_rank: '',
              ke_rank: '',
              jumlah_bintang: 0,
              harga: 35000,
              estimasi_hari: 1
            }
          ]
        };
        setPackages(mockData);
        setActiveTab('Rank');
        setPackagesError(false);
      } finally {
        setLoading(false);
      }
    };

    const loadStats = async () => {
      try {
        const response = await fetch(`${API_URL}/joki/stats`);
        if (!response.ok) throw new Error('Failed');
        const data = await response.json();
        if (data.status === 'success' && data.data) {
          setStats({
            sukses: data.data.sukses || 0,
            rating: data.data.rating || 0
          });
          setStatsLoaded(true);
        }
      } catch (err) {
        console.error('Failed to load stats:', err);
        // Fallback stats
        setStats({ sukses: 127, rating: 4.9 });
        setStatsLoaded(true);
      }
    };

    loadData();
    loadStats();
  }, []);

  const handleRetry = () => {
    setLoading(true);
    setApiError(false);
    setPackagesError(false);
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <SimpleJokiNavbar locale={locale} />
      
      {/* Hero Section - Full Screen with Glassmorphism */}
      <GamingHeroSection 
        locale={locale} 
        stats={stats} 
        statsLoaded={statsLoaded} 
      />
      
      {/* Package Cards Section */}
      <ModernPackageCards
        packages={packages}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        loading={loading}
        apiError={apiError}
        packagesError={packagesError}
        locale={locale}
        waAdmin={waAdmin}
        onRetry={handleRetry}
      />
      
      {/* Footer */}
      <JokiFooter />
    </div>
  );
}
