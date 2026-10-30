import { notFound } from "next/navigation";
import Link from "next/link";

interface Props {
  params: { slug: string; locale: string };
}

async function getStorefront(slug: string) {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api"}/store/${slug}`,
      { cache: "no-store" }
    );
    if (!res.ok) return null;
    const data = await res.json();
    return data.status === "success" ? data.data : null;
  } catch {
    return null;
  }
}

function StarBar({ rating, total }: { rating: number; total: number }) {
  const stars = Math.round(rating);
  return (
    <div className="flex items-center gap-1">
      {Array(5).fill(0).map((_, i) => (
        <svg key={i} className={`w-4 h-4 ${i < stars ? "text-yellow-400" : "text-gray-600"}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
      <span className="text-sm text-gray-400 ml-1">{rating} ({total} ulasan)</span>
    </div>
  );
}

export default async function StorefrontPage({ params }: Props) {
  const data = await getStorefront(params.slug);
  if (!data) return notFound();

  const { store, stats, products } = data;

  const fmt = (n: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Banner */}
      <div className="w-full h-40 md:h-56 rounded-2xl overflow-hidden bg-gradient-to-br from-primary/20 to-blue-900 mb-0 relative">
        {store.banner ? (
          <img src={store.banner} alt="Banner" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center opacity-20">
            <p className="text-8xl font-black text-white">{store.name[0]}</p>
          </div>
        )}
      </div>

      {/* Profile Info */}
      <div className="bg-dark-card border border-gray-800 rounded-2xl p-6 -mt-12 relative shadow-2xl mb-8">
        <div className="flex flex-col md:flex-row items-start gap-5">
          {/* Avatar */}
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-black text-3xl font-extrabold shadow-lg border-4 border-dark-card flex-shrink-0 -mt-4">
            {store.avatar ? (
              <img src={store.avatar} alt={store.name} className="w-full h-full rounded-full object-cover" />
            ) : (
              store.name[0].toUpperCase()
            )}
          </div>

          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h1 className="text-2xl font-extrabold text-white">{store.name}</h1>
              {store.is_verified && (
                <span className="bg-blue-500/20 text-blue-400 text-xs font-bold px-2 py-0.5 rounded-full border border-blue-500/30">
                  ✓ Verified
                </span>
              )}
            </div>
            {store.description && (
              <p className="text-gray-400 text-sm mb-3 max-w-xl">{store.description}</p>
            )}
            <StarBar rating={stats.avg_rating} total={stats.total_ulasan} />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mt-6 pt-5 border-t border-gray-800">
          {[
            { label: "Produk Aktif", val: stats.total_produk },
            { label: "Total Terjual", val: stats.total_terjual },
            { label: "Ulasan", val: stats.total_ulasan },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-2xl font-extrabold text-white">{s.val}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Produk */}
      <h2 className="text-xl font-bold text-white mb-4">Produk Toko</h2>
      {products.length === 0 ? (
        <div className="text-center py-16 text-gray-500 bg-dark-card rounded-2xl border border-gray-800">
          <p className="text-4xl mb-3">📦</p>
          <p>Toko ini belum memiliki produk yang aktif.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((p: any) => (
            <div key={p.id} className="bg-dark-card border border-gray-800 rounded-xl p-4 hover:border-gray-600 transition-colors">
              <div className="w-full h-16 rounded-lg bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center mb-3 text-2xl">
                {p.logo ? <img src={p.logo} alt={p.nama} className="h-12 object-contain" /> : "🎮"}
              </div>
              <h3 className="text-white text-xs font-medium leading-tight mb-2 line-clamp-2">{p.nama}</h3>
              <p className="text-primary font-bold text-sm">
                {fmt(p.harga_jual)}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
