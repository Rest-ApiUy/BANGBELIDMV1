import GameGrid from "../components/GameGrid";
import BannerCarousel from "../components/BannerCarousel";
import TrendingGames from "../components/TrendingGames";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

export const revalidate = 0;

async function getBanners() {
  try {
    const res = await fetch(`${API_URL}/banners`, { cache: 'no-store' });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data || [];
  } catch {
    return [];
  }
}

async function getGames() {
  try {
    const res = await fetch(`${API_URL}/games`, { cache: 'no-store' });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data || [];
  } catch {
    return [];
  }
}

async function getCategories() {
  try {
    const res = await fetch(`${API_URL}/categories`, { cache: 'no-store' });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data || [];
  } catch {
    return [];
  }
}

async function getSettings() {
  try {
    const res = await fetch(`${API_URL}/settings`, { cache: 'no-store' });
    if (res.ok) {
      const json = await res.json();
      return json.data || {};
    }
  } catch (e) {
    console.error('Failed to fetch settings:', e);
  }
  return {};
}

export default async function Home({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  // Semua fetch dijalankan PARALEL — total waktu = fetch terlama, bukan jumlah semua fetch
  const [apiGames, apiCategories, settings, banners] = await Promise.all([
    getGames(),
    getCategories(),
    getSettings(),
    getBanners(),
  ]);

  const webName = settings?.nama_toko || "BANGBELIDM";

  const allGames = apiGames.map((g: any) => ({
    id: g.id,
    name: g.nama,
    image: g.gambar,
    slug: g.slug,
    kategori: g.kategori
  }));

  const trendingGames = allGames.slice(0, 4);
  const categories = apiCategories.map((c: any) => c.nama);

  const { q } = await searchParams;
  const searchQuery = q?.toLowerCase() || "";
  const displayGames = searchQuery
    ? allGames.filter((g: any) => g.name.toLowerCase().includes(searchQuery))
    : allGames;

  return (
    <div className="flex flex-col w-full bg-dark-bg">
      {/* Hero Banner Area */}
      <BannerCarousel webName={webName} banners={banners} />

      {/* Main Container for Content */}
      <div className="container mx-auto px-4 py-8">
        
        {/* Trending Section */}
        <TrendingGames games={trendingGames} />

        <GameGrid allGames={displayGames} categories={categories} />

      </div>
    </div>
  );
}
