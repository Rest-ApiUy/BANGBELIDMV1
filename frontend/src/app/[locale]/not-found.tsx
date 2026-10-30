import Link from "next/link";
import Image from "next/image";

async function fetchSettingsLayout() {
  try {
    const res = await fetch('http://127.0.0.1:8000/api/settings', { cache: 'no-store' });
    if (res.ok) {
      const json = await res.json();
      return json.data || {};
    }
  } catch (e) {
    console.error('Failed to fetch settings:', e);
  }
  return {};
}

export default async function NotFound() {
  const settings = await fetchSettingsLayout();
  const webName = settings?.nama_toko || "BangBeliDM";

  return (
    <div className="min-h-screen bg-dark-bg text-gray-300 font-sans flex flex-col items-center justify-center p-4 relative overflow-hidden">
      
      {/* Background Effects */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-red-600/10 blur-[120px] rounded-full pointer-events-none opacity-50"></div>
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[80px] rounded-full pointer-events-none opacity-40"></div>
      
      <div className="bg-dark-card border border-gray-800 rounded-3xl p-10 md:p-16 shadow-2xl text-center max-w-2xl w-full relative z-10 animate-in zoom-in-95 duration-500 flex flex-col items-center">
        
        {/* Logo */}
        <div className="mb-8 hover:scale-105 transition-transform duration-300">
          {settings?.logo_toko ? (
            <img src={settings.logo_toko} alt={webName} className="h-20 object-contain mx-auto drop-shadow-[0_0_15px_rgba(255,215,0,0.3)]" />
          ) : (
            <div className="w-20 h-20 bg-primary rounded-2xl flex items-center justify-center font-extrabold italic text-black text-4xl shadow-[0_0_20px_rgba(255,215,0,0.5)] mx-auto">
              {webName[0]}
            </div>
          )}
        </div>

        {/* 404 Header */}
        <h1 className="text-[8rem] md:text-[10rem] font-black text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-700 leading-none mb-4 drop-shadow-2xl">
          404
        </h1>
        
        <h2 className="text-2xl md:text-3xl font-bold text-white mb-6 uppercase tracking-wider">
          Halaman Tidak <span className="text-primary">Ditemukan</span>
        </h2>
        
        <p className="text-gray-400 text-base md:text-lg mb-10 leading-relaxed max-w-md mx-auto">
          Ups! Sepertinya Anda tersesat. Halaman yang Anda cari mungkin telah dihapus, dipindahkan, atau memang tidak pernah ada.
        </p>

        {/* Action Button */}
        <Link 
          href="/" 
          className="inline-flex items-center gap-3 px-8 py-4 bg-primary hover:bg-primary/90 text-black font-bold rounded-xl transition-all duration-300 hover:scale-105 shadow-[0_0_20px_rgba(255,215,0,0.25)] hover:shadow-[0_0_30px_rgba(255,215,0,0.4)] uppercase tracking-wide text-sm"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
          </svg>
          Kembali ke Beranda
        </Link>

      </div>

      <div className="absolute bottom-8 text-gray-600 text-sm font-medium z-10">
        © {new Date().getFullYear()} {webName}. All rights reserved.
      </div>
    </div>
  );
}
