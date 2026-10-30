"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";

interface Game {
  id: number | string;
  name: string;
  image: string;
  slug: string;
  kategori: string;
}

interface TrendingGamesProps {
  games: Game[];
}

export default function TrendingGames({ games }: TrendingGamesProps) {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const item: any = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
  };

  return (
    <div className="mb-12">
      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-50px" }}
        variants={{
          hidden: { opacity: 0, y: 20 },
          show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
        } as any}
      >
        <h2 className="text-2xl font-bold text-white mb-1 flex items-center gap-2">
          <span className="text-primary">🔥</span> TRENDING
        </h2>
        <p className="text-gray-400 text-sm mb-6">
          Berikut adalah beberapa produk yang paling populer saat ini.
        </p>
      </motion.div>

      <motion.div
        className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6"
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-50px" }}
      >
        {games.map((game) => (
          <motion.div key={game.id} variants={item}>
            <Link
              href={`/game/${game.slug}`}
              className="relative group rounded-2xl overflow-hidden cursor-pointer hover:ring-2 hover:ring-primary hover:ring-offset-2 hover:ring-offset-dark-bg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 bg-dark-card block h-full"
            >
              <div className="absolute top-0 w-full h-4 bg-white/10 blur-md rounded-t-2xl z-10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <div className="aspect-square relative overflow-hidden rounded-2xl">
                <img
                  src={game.image}
                  alt={game.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent group-hover:via-transparent transition-colors duration-300"></div>
                <img src="/border-overlay.png" alt="border overlay" className="absolute inset-0 w-full h-full object-fill pointer-events-none z-10" />
              </div>
              <div className="absolute bottom-0 left-0 w-full p-3 md:p-4 z-20">
                <h3 className="text-white text-sm md:text-base font-bold truncate group-hover:text-primary transition-colors shadow-black drop-shadow-md">
                  {game.name}
                </h3>
                <p className="text-gray-300 text-xs mt-0.5 truncate drop-shadow-md">
                  {game.kategori || "Game"}
                </p>
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
