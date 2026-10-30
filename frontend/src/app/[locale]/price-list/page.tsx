"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";

export default function PriceListPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBrand, setSelectedBrand] = useState<string>("Semua");
  const [visibleCount, setVisibleCount] = useState(20);

  // Reset pagination when filter changes
  useEffect(() => {
    setVisibleCount(20);
  }, [searchQuery, selectedBrand]);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api"}/products?t=${Date.now()}`)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setProducts(data.data || []);
        }
      })
      .catch(err => console.error("Failed to load products:", err))
      .finally(() => setLoading(false));
  }, []);

  const uniqueBrands = useMemo(() => {
    const brands = products.map(p => p.brand).filter(Boolean);
    return ["Semua", ...Array.from(new Set(brands))].sort();
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchBrand = selectedBrand === "Semua" || p.brand === selectedBrand;
      const matchSearch = p.nama?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.brand?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchBrand && matchSearch;
    });
  }, [products, selectedBrand, searchQuery]);

  const displayedProducts = filteredProducts.slice(0, visibleCount);

  return (
    <div className="min-h-screen bg-dark-bg text-white font-sans">
      
      {/* Hero Section */}
      <div className="relative pt-24 pb-16 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-primary/20 blur-[100px] rounded-full pointer-events-none opacity-50"></div>
        <div className="container mx-auto px-4 relative z-10 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4 tracking-tight">Daftar Harga <span className="text-primary">Produk</span></h1>
          <p className="text-gray-400 max-w-2xl mx-auto text-sm md:text-base">
            Bandingkan harga untuk Publik dan Reseller (Basic, Gold, Platinum). Dapatkan harga termurah dengan melakukan *upgrade* tingkat *member* Anda!
          </p>
        </div>
      </div>

      <main className="container mx-auto px-4 pb-20">
        
        {/* Filter & Search Bar */}
        <div className="bg-dark-card border border-gray-800 rounded-2xl p-4 md:p-6 shadow-xl mb-8 flex flex-col md:flex-row gap-4 justify-between items-center relative z-10">
          <div className="w-full md:w-1/3 relative">
            <input 
              type="text" 
              placeholder="Cari produk atau game..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-dark-bg border border-gray-700 text-white pl-12 pr-4 py-3 rounded-xl focus:outline-none focus:border-primary transition-colors"
            />
            <svg className="w-5 h-5 text-gray-500 absolute left-4 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
          </div>

          <div className="w-full md:w-auto flex-1 overflow-x-auto hide-scrollbar">
            <div className="flex gap-2 min-w-max pb-1 md:pb-0">
              {uniqueBrands.slice(0, 15).map(brand => (
                <button
                  key={brand as string}
                  onClick={() => setSelectedBrand(brand as string)}
                  className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all border ${
                    selectedBrand === brand 
                    ? 'bg-primary/20 border-primary text-primary shadow-[0_0_10px_rgba(255,215,0,0.2)]' 
                    : 'bg-dark-bg border-gray-700 text-gray-400 hover:border-gray-500 hover:text-white'
                  }`}
                >
                  {brand as string}
                </button>
              ))}
              {uniqueBrands.length > 15 && (
                <select 
                  className="bg-dark-bg border border-gray-700 text-gray-400 px-4 py-2 rounded-xl text-sm font-bold outline-none cursor-pointer hover:border-gray-500 hover:text-white transition-colors"
                  onChange={(e) => setSelectedBrand(e.target.value)}
                  value={selectedBrand === "Semua" || uniqueBrands.slice(0,15).includes(selectedBrand as any) ? "" : selectedBrand}
                >
                  <option value="" disabled>Lainnya...</option>
                  {uniqueBrands.slice(15).map(brand => (
                    <option key={brand as string} value={brand as string}>{brand as string}</option>
                  ))}
                </select>
              )}
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-dark-card border border-gray-800 rounded-2xl shadow-xl overflow-hidden relative z-10">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-300 whitespace-nowrap">
              <thead className="text-xs uppercase bg-dark-bg/80 text-gray-400 border-b border-gray-800">
                <tr>
                  <th scope="col" className="px-6 py-4 font-bold rounded-tl-xl">Produk / Item</th>
                  <th scope="col" className="px-6 py-4 font-bold">Harga Publik</th>
                  <th scope="col" className="px-6 py-4 font-bold text-gray-400">Harga Basic</th>
                  <th scope="col" className="px-6 py-4 font-bold text-yellow-500">Harga Gold</th>
                  <th scope="col" className="px-6 py-4 font-bold text-blue-400">Harga Platinum</th>
                  <th scope="col" className="px-6 py-4 font-bold text-center rounded-tr-xl">Status</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [...Array(10)].map((_, i) => (
                    <tr key={i} className="border-b border-gray-800/50">
                      <td className="px-6 py-4"><div className="h-4 bg-gray-800 rounded w-48 animate-pulse"></div></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-800 rounded w-24 animate-pulse"></div></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-800 rounded w-24 animate-pulse"></div></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-800 rounded w-24 animate-pulse"></div></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-800 rounded w-24 animate-pulse"></div></td>
                      <td className="px-6 py-4 flex justify-center"><div className="h-6 bg-gray-800 rounded-full w-16 animate-pulse"></div></td>
                    </tr>
                  ))
                ) : displayedProducts.length > 0 ? (
                  displayedProducts.map((p, index) => (
                    <tr key={p.id} className="border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors">
                      <td className="px-6 py-4 font-bold text-white flex flex-col">
                        <span>{p.nama}</span>
                        <span className="text-xs font-normal text-gray-500 mt-0.5">{p.brand}</span>
                      </td>
                      <td className="px-6 py-4 font-semibold text-white">Rp {parseFloat(p.harga_jual || "0").toLocaleString('id-ID')}</td>
                      <td className="px-6 py-4 text-gray-400">Rp {parseFloat(p.harga_basic || p.harga_jual || "0").toLocaleString('id-ID')}</td>
                      <td className="px-6 py-4 font-semibold text-yellow-500">Rp {parseFloat(p.harga_gold || p.harga_jual || "0").toLocaleString('id-ID')}</td>
                      <td className="px-6 py-4 font-bold text-blue-400">Rp {parseFloat(p.harga_platinum || p.harga_jual || "0").toLocaleString('id-ID')}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-3 py-1 text-[10px] font-bold uppercase rounded-full border ${['Normal', 'Tersedia', 'Aktif'].includes(p.status) ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                          {p.status || 'Normal'}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <svg className="w-16 h-16 text-gray-700 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        <p className="text-gray-400 text-lg">Tidak ada produk yang ditemukan.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          
          {!loading && filteredProducts.length > 0 && (
             <div className="p-4 border-t border-gray-800 bg-dark-bg/50 text-center flex flex-col items-center justify-center space-y-3">
               <p className="text-xs text-gray-500">Menampilkan {displayedProducts.length} dari {filteredProducts.length} produk.</p>
               {filteredProducts.length > displayedProducts.length && (
                 <button 
                   onClick={() => setVisibleCount(prev => prev + 20)}
                   className="px-6 py-2 bg-gray-800 hover:bg-gray-700 text-white font-semibold rounded-full transition-colors text-sm border border-gray-700"
                 >
                   Lihat Lainnya
                 </button>
               )}
             </div>
          )}
        </div>
        
      </main>
    </div>
  );
}
