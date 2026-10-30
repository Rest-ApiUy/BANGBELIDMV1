"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function GameGrid({ 
  allGames, 
  categories 
}: { 
  allGames: any[]; 
  categories: string[];
}) {
  const [activeCategory, setActiveCategory] = useState("Games");
  const [displayLimit, setDisplayLimit] = useState(12);

  // Filter games based on active category
  const filteredGames = allGames.filter((game) => {
    if (!game.kategori && activeCategory === 'Games') return true;
    return game.kategori === activeCategory;
  });

  const displayedGames = filteredGames.slice(0, displayLimit);

  const handleShowMore = () => {
    setDisplayLimit(prev => prev + 12);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  const itemVariants: any = {
    hidden: { opacity: 0, scale: 0.95, y: 10 },
    show: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <>
      {/* Product Tabs */}
      <div className="flex overflow-x-auto no-scrollbar gap-3 mb-8 pb-2">
        {categories.map((cat) => {
          const isActive = activeCategory === cat;
          return (
            <button 
              key={cat} 
              onClick={() => {
                setActiveCategory(cat);
                setDisplayLimit(12); // Reset limit when switching category
              }}
              className={`px-6 py-2 font-bold rounded-full text-sm whitespace-nowrap transition-all duration-300 ${isActive ? 'bg-primary text-dark-bg shadow-lg shadow-primary/20 scale-105' : 'bg-dark-card text-gray-300 hover:bg-dark-hover'}`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Products Grid */}
      <AnimatePresence mode="wait">
        <motion.div 
          key={activeCategory} // re-animate when category changes
          className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 md:gap-4 mb-8"
          variants={containerVariants}
          initial="hidden"
          animate="show"
          exit="hidden"
        >
          {filteredGames.length === 0 && (
            <p className="text-gray-400 col-span-full">Tidak ada produk untuk kategori {activeCategory}</p>
          )}
          
          {displayedGames.map((game: any) => (
            <motion.div key={game.id} variants={itemVariants} layoutId={`game-${game.id}`}>
              <Link href={`/game/${game.slug}`} className="group relative rounded-xl overflow-hidden cursor-pointer bg-dark-card hover:ring-2 hover:ring-primary hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 block border border-transparent h-full">
                <div className="absolute top-0 w-full h-4 bg-white/5 blur-md rounded-t-xl z-10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="aspect-square relative overflow-hidden rounded-xl">
                  <img src={game.image} alt={game.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent group-hover:via-transparent transition-colors duration-300"></div>
                  <img src="/border-overlay.png" alt="border overlay" className="absolute inset-0 w-full h-full object-fill pointer-events-none z-10" />
                </div>
                <div className="absolute bottom-0 left-0 w-full p-4 pb-5 z-20">
                  <h3 className="text-white text-xs md:text-sm font-bold truncate group-hover:text-primary transition-colors drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
                    {game.name}
                  </h3>
                  <p className="text-gray-300 text-[10px] md:text-xs mt-0.5 truncate drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">{game.kategori || 'Game'}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </AnimatePresence>

      {/* Show More Button */}
      {displayLimit < filteredGames.length && (
        <div className="flex justify-center mt-4">
          <button 
            onClick={handleShowMore}
            className="px-8 py-3 bg-dark-card text-white hover:text-primary hover:bg-dark-hover font-bold rounded-full text-sm transition-all duration-300 border border-gray-700 hover:border-primary shadow-sm hover:shadow-primary/10 hover:shadow-lg"
          >
            Lihat Lainnya
          </button>
        </div>
      )}
    </>
  );
}
