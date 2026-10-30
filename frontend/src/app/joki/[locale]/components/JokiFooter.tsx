'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { resolveBangbelidmOrigin } from '@/lib/bangbelidmLinks';
import { Sparkles, Heart, ExternalLink } from 'lucide-react';

export default function JokiFooter() {
  const params = useParams();
  const locale = (params?.locale as string) || 'id-id';
  const [bangbelidmHomeUrl, setBangbelidmHomeUrl] = useState<string | null>(null);

  useEffect(() => {
    setBangbelidmHomeUrl(resolveBangbelidmOrigin());
  }, []);

  return (
    <footer className="relative bg-slate-950 border-t border-slate-800/50 overflow-hidden">
      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900/50 to-slate-950" />
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          {/* Brand Section */}
          <div className="flex flex-col items-center md:items-start">
            <div className="flex items-center gap-2 mb-3">
              <div className="px-4 py-1.5 bg-gradient-to-r from-violet-600 to-purple-600 rounded-lg">
                <span className="text-white font-bold text-lg">McGogoy</span>
              </div>
              <Sparkles className="w-5 h-5 text-violet-400" />
            </div>
            <p className="text-sm text-slate-500 max-w-xs">
              Jasa joki Magic Chess: Go Go profesional. Rank naik cepat, aman, dan terpercaya.
            </p>
          </div>

          {/* Copyright & Main Link */}
          <div className="flex flex-col items-center text-center">
            <p className="text-slate-400 text-sm mb-2">
              © {new Date().getFullYear()}{' '}
              <span className="font-semibold text-violet-400">McGogoy</span>
              {' '}×{' '}
              <a 
                href={bangbelidmHomeUrl || '/'}
                className="hover:text-violet-300 transition-colors"
              >
                BangBeliDM
              </a>
              . Semua hak dilindungi.
            </p>
            <p className="text-xs text-slate-500 flex items-center gap-1">
              Dibuat dengan <Heart className="w-3 h-3 text-red-400 fill-current" /> di Indonesia
            </p>
          </div>

          {/* Legal Links */}
          <nav className="flex flex-col items-center md:items-end gap-3" aria-label="Tautan legal">
            <div className="flex items-center gap-4 flex-wrap justify-center md:justify-end">
              <Link 
                href={`/joki/${locale}/terms`}
                className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-violet-400 transition-colors"
              >
                <span>📄</span>
                <span>Syarat & Ketentuan</span>
              </Link>
              <Link 
                href={`/joki/${locale}/privacy`}
                className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-violet-400 transition-colors"
              >
                <span>🔒</span>
                <span>Kebijakan Privasi</span>
              </Link>
            </div>
            <Link 
              href={`/joki/${locale}/faq`}
              className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-violet-400 transition-colors"
            >
              <span>❓</span>
              <span>FAQ</span>
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
