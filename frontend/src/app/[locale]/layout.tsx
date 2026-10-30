import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "../globals.css";
import Link from "next/link";
import { Providers } from "./providers";
import { getServerSession } from "next-auth/next";
import Header from "../components/Header";
import AnnouncementModal from "@/components/AnnouncementModal";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import BTokenPromoToast from "@/components/BTokenPromoToast";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "BangBeliDM - Top Up Game Murah & Cepat",
  description: "Platform top up game tercepat dan termurah di Indonesia.",
};

async function fetchSettingsLayout() {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';
    const res = await fetch(`${apiUrl}/settings`, { cache: 'no-store' });
    if (res.ok) {
      const json = await res.json();
      return json.data || {};
    }
  } catch (e) {
    console.error('Failed to fetch settings:', e);
  }
  return {};
}

import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession(authOptions);
  const settings = await fetchSettingsLayout();
  const webName = settings?.nama_toko || "BangBeliDM";
  const currentYear = new Date().getFullYear();

  const isMaintenance = settings?.maintenance_mode === '1' || settings?.maintenance_mode === true || settings?.maintenance_mode === 'true';

  return (
    <html lang="id">
      <body className={`${inter.className} min-h-screen bg-dark-bg text-white flex flex-col ${isMaintenance ? 'overflow-hidden' : ''}`}>

        {/* Announcement Modal */}
        <AnnouncementModal settings={settings} />
        <BTokenPromoToast settings={settings} />

        {/* Maintenance Overlay Modal */}
        {isMaintenance && (
          <div className="fixed inset-0 z-[100] backdrop-blur-md bg-black/70 flex items-center justify-center p-4">
            <div className="bg-dark-card border border-gray-800 p-8 rounded-2xl max-w-lg w-full text-center shadow-2xl relative overflow-hidden animate-fade-in-up">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-purple-600"></div>
              <div className="mb-6 flex justify-center">
                <div className="bg-primary/20 p-4 rounded-full">
                  <svg className="w-16 h-16 text-primary animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
              </div>
              <h1 className="text-2xl font-bold mb-3">Sedang Perbaikan</h1>
              <p className="text-gray-400 mb-8 text-sm leading-relaxed">
                Kami sedang melakukan pemeliharaan dan peningkatan sistem untuk memberikan pengalaman yang lebih baik. Silakan kembali beberapa saat lagi.
              </p>
              {settings?.wa_cs && (
                <a href={`https://wa.me/${settings.wa_cs}`} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 bg-primary text-white font-semibold py-2.5 px-6 rounded-xl hover:bg-primary/90 transition-all w-full">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.274.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.1.824zm-3.423-14.416c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm.029 18.88c-1.161 0-2.305-.292-3.318-.844l-3.677.964.984-3.595c-.607-1.052-.927-2.246-.926-3.468.001-3.825 3.113-6.937 6.937-6.937 3.825 0 6.938 3.112 6.938 6.937 0 3.825-3.113 6.938-6.938 6.938z" /></svg>
                  Hubungi Customer Service
                </a>
              )}
            </div>
          </div>
        )}

        <Providers>
          {/* Top Navbar Area */}
          <Header session={session} settings={settings} />

          {/* Main Content */}
          <main className="flex-grow">
            {children}
          </main>

          {/* Footer Shape Divider */}
          <div className="relative w-full overflow-hidden leading-[0] bg-dark-bg mt-12 translate-y-[1px] z-10">
            <svg
              className="relative block w-[calc(100%+1.3px)] h-[40px] md:h-[70px] lg:h-[90px]"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 1200 120"
              preserveAspectRatio="none"
            >
              <path
                d="M0,0 C300,120 900,120 1200,0 L1200,120 L0,120 Z"
                className="fill-[#27272a]"
              ></path>
            </svg>
          </div>

          <footer className="bg-dark-card pt-6 pb-6 relative z-10">
            <div className="container mx-auto px-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-8">
                <div className="lg:col-span-1">
                  <h3 className="text-xl font-bold italic mb-4">{webName}</h3>
                  <p className="text-gray-400 text-sm mb-4">
                    {webName} adalah tempat top up games dan voucher termurah dan tercepat di Indonesia.
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-white mb-4">Peta Situs</h4>
                  <ul className="text-gray-400 text-sm space-y-2">
                    <li><Link href="/" className="hover:text-primary transition-colors duration-300">Beranda</Link></li>
                    <li><Link href="/login" className="hover:text-primary transition-colors duration-300">Masuk</Link></li>
                    <li><Link href="/cek-transaksi" className="hover:text-primary transition-colors duration-300">Cek Transaksi</Link></li>
                    <li><Link href="/reviews" className="hover:text-primary transition-colors duration-300">Ulasan</Link></li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-bold text-white mb-4">Kemitraan</h4>
                  <ul className="text-gray-400 text-sm space-y-2">
                    <li><Link href="/price-list" className="hover:text-primary transition-colors duration-300">Price List</Link></li>
                    <li><Link href="/api-docs" className="hover:text-primary transition-colors duration-300">Dokumentasi API</Link></li>
                    <li><a href={settings?.wa_admin ? `https://wa.me/${settings.wa_admin}` : "#"} target="_blank" className="hover:text-primary transition-colors duration-300">Kontak</a></li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-bold text-white mb-4">Dukungan</h4>
                  <ul className="text-gray-400 text-sm space-y-2">
                    <li><Link href="/contact" className="hover:text-primary transition-colors duration-300">Formulir Laporan / Permintaan</Link></li>
                    <li><a href={settings?.wa_cs ? `https://wa.me/${settings.wa_cs}` : "#"} target="_blank" className="hover:text-primary transition-colors duration-300">Whatsapp CS</a></li>
                    <li><a href={settings?.email_toko ? `mailto:${settings.email_toko}` : "#"} className="hover:text-primary transition-colors duration-300">Email</a></li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-bold text-white mb-4">Legalitas</h4>
                  <ul className="text-gray-400 text-sm space-y-2">
                    <li><Link href="/privacy" className="hover:text-primary transition-colors duration-300">Kebijakan Privasi</Link></li>
                    <li><Link href="/terms" className="hover:text-primary transition-colors duration-300">Syarat & Ketentuan</Link></li>
                  </ul>
                </div>
              </div>
              <div className="text-center text-gray-500 text-xs border-t border-gray-800 pt-6 uppercase">
                © {currentYear} {webName}. All rights reserved.
              </div>
            </div>
          </footer>
          <FloatingWhatsApp settings={settings} />
        </Providers>
      </body>
    </html>
  );
}
