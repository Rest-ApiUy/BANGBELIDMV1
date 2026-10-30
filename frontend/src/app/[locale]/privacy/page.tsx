"use client";

import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-dark-bg text-gray-300 font-sans pb-20">
      
      {/* Hero Section */}
      <div className="relative pt-24 pb-16 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/10 blur-[100px] rounded-full pointer-events-none opacity-50"></div>
        <div className="container mx-auto px-4 relative z-10 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4 tracking-tight">Kebijakan <span className="text-primary">Privasi</span></h1>
          <p className="text-gray-400 max-w-2xl mx-auto text-sm md:text-base">
            Terakhir diperbarui: {new Date().toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'})}
          </p>
        </div>
      </div>

      <main className="container mx-auto px-4 max-w-4xl relative z-10">
        <div className="bg-dark-card border border-gray-800 rounded-3xl p-6 md:p-10 shadow-2xl leading-relaxed space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-500">
          
          <section>
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-primary/20 text-primary flex items-center justify-center text-sm">1</span>
              Pendahuluan
            </h2>
            <p>
              Selamat datang di BangBeliDM. Kami sangat menghargai privasi Anda dan berkomitmen untuk melindungi informasi pribadi Anda. Kebijakan Privasi ini menjelaskan bagaimana kami mengumpulkan, menggunakan, mengungkapkan, dan mengamankan informasi Anda saat Anda mengunjungi situs web dan layanan kami.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-primary/20 text-primary flex items-center justify-center text-sm">2</span>
              Informasi yang Kami Kumpulkan
            </h2>
            <p className="mb-2">Kami dapat mengumpulkan informasi pribadi Anda berupa:</p>
            <ul className="list-disc pl-5 space-y-2 text-gray-400">
              <li><strong>Informasi Identifikasi:</strong> Nomor WhatsApp, alamat email, dan nama saat Anda melakukan transaksi atau pendaftaran.</li>
              <li><strong>Data Transaksi:</strong> User ID Game, Server ID, dan detail pesanan Anda untuk keperluan pengiriman produk (top up).</li>
              <li><strong>Data Teknis:</strong> Alamat IP, jenis browser, dan informasi log standar untuk keperluan analitik dan keamanan situs.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-primary/20 text-primary flex items-center justify-center text-sm">3</span>
              Penggunaan Informasi
            </h2>
            <p className="mb-2">Informasi yang kami kumpulkan digunakan untuk:</p>
            <ul className="list-disc pl-5 space-y-2 text-gray-400">
              <li>Memproses dan menyelesaikan pesanan (Top Up) yang Anda minta.</li>
              <li>Mengirimkan struk, konfirmasi pesanan, atau informasi terkait kendala pesanan melalui WhatsApp atau Email.</li>
              <li>Meningkatkan kualitas layanan dan antarmuka website kami.</li>
              <li>Mencegah penipuan dan mendeteksi aktivitas yang mencurigakan (Fraud).</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-primary/20 text-primary flex items-center justify-center text-sm">4</span>
              Keamanan Data
            </h2>
            <p>
              Kami menerapkan langkah-langkah keamanan fisik, elektronik, dan administratif yang tepat untuk melindungi informasi pribadi Anda dari akses, penggunaan, atau pengungkapan yang tidak sah. Namun, tidak ada transmisi data melalui internet yang 100% aman; kami berusaha keras melindungi data Anda tetapi tidak dapat memberikan garansi mutlak.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-primary/20 text-primary flex items-center justify-center text-sm">5</span>
              Pihak Ketiga
            </h2>
            <p>
              Kami tidak menjual atau menyewakan informasi pribadi Anda kepada pihak ketiga. Kami mungkin membagikan informasi pesanan dengan *Payment Gateway* dan *Provider/Vendor Game* secara eksklusif hanya untuk memproses transaksi Anda.
            </p>
          </section>

          <div className="pt-8 border-t border-gray-800 mt-12 flex flex-col items-center justify-center text-center">
            <p className="text-gray-400 mb-4">Punya pertanyaan lebih lanjut mengenai kebijakan privasi kami?</p>
            <Link href="/contact" className="px-6 py-3 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-colors">
              Hubungi Kami
            </Link>
          </div>

        </div>
      </main>

    </div>
  );
}
