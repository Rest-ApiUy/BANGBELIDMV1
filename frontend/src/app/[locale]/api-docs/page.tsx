"use client";

import Link from "next/link";

export default function ApiDocsPage() {
  return (
    <div className="min-h-screen bg-dark-bg text-gray-300 font-sans flex items-center justify-center p-4">
      
      <div className="bg-dark-card border border-gray-800 rounded-3xl p-10 md:p-16 shadow-2xl text-center max-w-2xl w-full animate-in zoom-in-95 duration-500">
        
        <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-8 relative">
          <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping"></div>
          <svg className="w-12 h-12 text-primary relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path>
          </svg>
        </div>

        <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-6">
          Dokumentasi <span className="text-primary">API</span>
        </h1>
        
        <p className="text-gray-400 text-lg mb-10 leading-relaxed">
          Fitur ini sedang dalam tahap pengembangan (H2H). Kami sedang menyiapkan sistem terbaik bagi para Reseller/H2H agar dapat terhubung dengan server BangBeliDM. Nantikan pembaruannya!
        </p>

        <div className="inline-block bg-primary/10 border border-primary/30 text-primary font-bold px-8 py-3 rounded-full uppercase tracking-widest text-sm shadow-[0_0_15px_rgba(255,215,0,0.2)]">
          Coming Soon
        </div>

        <div className="mt-12 pt-8 border-t border-gray-800">
          <Link href="/" className="text-gray-400 hover:text-white transition-colors underline underline-offset-4">
            Kembali ke Beranda
          </Link>
        </div>

      </div>

    </div>
  );
}
