"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Game {
  id: number;
  nama: string;
  gambar: string;
  slug: string;
  kategori: string;
}

export default function SearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Fetch games when focused for the first time
  useEffect(() => {
    if (isFocused && games.length === 0 && !loading) {
      setLoading(true);
      fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'}/games`)
        .then(res => res.json())
        .then(data => {
          if (data.data) {
            setGames(data.data);
          }
        })
        .catch(e => console.error(e))
        .finally(() => setLoading(false));
    }
  }, [isFocused, games.length, loading]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsFocused(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [wrapperRef]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Do nothing on submit for live autocomplete
  };

  const filteredGames = games.filter(game => 
    game.nama.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div ref={wrapperRef} className="relative w-full z-50">
      <form onSubmit={handleSearch} className="relative w-full">
        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
        </span>
        <input
          type="text"
          placeholder="Cari Game atau Voucher"
          className="w-full bg-dark-card text-sm text-white rounded-full py-2.5 pl-10 pr-4 focus:outline-none focus:ring-1 focus:ring-primary transition-all border border-gray-700"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
        />
      </form>

      {/* Autocomplete Dropdown */}
      {isFocused && query.trim().length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-dark-card border border-gray-700 rounded-xl shadow-2xl overflow-hidden max-h-96 overflow-y-auto">
          {filteredGames.length > 0 ? (
            <div className="flex flex-col">
              {filteredGames.map((game) => (
                <div 
                  key={game.id}
                  onClick={() => {
                    setQuery("");
                    setIsFocused(false);
                    router.push(`/game/${game.slug}`);
                  }}
                  className="flex items-center gap-4 p-3 hover:bg-gray-800 cursor-pointer transition-colors border-b border-gray-800/50 last:border-0"
                >
                  <div className="w-12 h-12 relative rounded-md overflow-hidden shrink-0">
                    <img src={game.gambar} alt={game.nama} className="w-full h-full object-cover" />
                    <img src="/border-overlay.png" alt="border overlay" className="absolute inset-0 w-full h-full object-fill pointer-events-none z-10" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-white font-bold text-sm">{game.nama}</h4>
                    <p className="text-gray-400 text-xs mt-0.5">{game.kategori || "Game"}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 text-center text-gray-400 text-sm">
              Produk yang dicari tidak ditemukan. Pastikan nama produk yang dicari sudah benar.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
