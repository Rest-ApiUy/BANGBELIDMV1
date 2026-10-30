"use client";

import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-dark-bg text-gray-300 font-sans pb-20">
      
      {/* Hero Section */}
      <div className="relative pt-24 pb-16 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/10 blur-[100px] rounded-full pointer-events-none opacity-50"></div>
        <div className="container mx-auto px-4 relative z-10 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4 tracking-tight">Syarat & <span className="text-primary">Ketentuan</span></h1>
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
              Penerimaan Syarat
            </h2>
            <p>
              Dengan mengakses dan menggunakan layanan BangBeliDM, Anda setuju untuk terikat oleh Syarat dan Ketentuan ini. Jika Anda tidak setuju dengan bagian mana pun dari syarat ini, Anda dilarang menggunakan atau mengakses situs ini.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-primary/20 text-primary flex items-center justify-center text-sm">2</span>
              Layanan Top Up
            </h2>
            <p className="mb-2">BangBeliDM menyediakan layanan pembelian voucher game dan top up langsung. Syarat penggunaannya meliputi:</p>
            <ul className="list-disc pl-5 space-y-2 text-gray-400">
              <li>Pengguna wajib memasukkan <strong>User ID dan Server ID</strong> yang valid dan benar. Kami tidak bertanggung jawab atas kegagalan atau kesalahan pengiriman akibat kelalaian pembeli dalam memasukkan ID.</li>
              <li>Proses pengiriman top up biasanya memakan waktu 1-10 menit, namun dalam kondisi antrean padat atau gangguan server pusat, proses bisa tertunda.</li>
              <li>Produk yang sudah dibeli dan diproses <strong>tidak dapat dibatalkan atau di-refund</strong> (dikembalikan dananya).</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-primary/20 text-primary flex items-center justify-center text-sm">3</span>
              Sistem Pembayaran
            </h2>
            <p className="mb-2">Ketentuan pembayaran kami adalah sebagai berikut:</p>
            <ul className="list-disc pl-5 space-y-2 text-gray-400">
              <li>Pembayaran harus dilakukan sesuai dengan nominal tagihan yang tertera, termasuk biaya layanan atau kode unik jika ada.</li>
              <li>Jika batas waktu pembayaran (*expired*) telah habis, pesanan Anda akan dibatalkan secara otomatis oleh sistem.</li>
              <li>Bukti pembayaran yang sah akan divalidasi oleh sistem payment gateway (seperti Tripay). Dilarang keras melakukan manipulasi bukti pembayaran atau tindakan kecurangan lainnya.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-primary/20 text-primary flex items-center justify-center text-sm">4</span>
              Akun Reseller & Member
            </h2>
            <p>
              Pengguna yang mendaftar akun diwajibkan untuk menjaga kerahasiaan *password* dan data akun. Tingkat member (Basic, Gold, Platinum) ditentukan berdasarkan kebijakan BangBeliDM dan dapat berubah atau dicabut apabila ditemukan indikasi penyalahgunaan atau kecurangan.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-primary/20 text-primary flex items-center justify-center text-sm">5</span>
              Penyelesaian Masalah
            </h2>
            <p>
              Apabila transaksi sukses di sistem kami namun diamond/item belum masuk dalam waktu 1x24 jam, harap hubungi Customer Support kami melalui kontak resmi dengan menyertakan Invoice atau Nomor Transaksi. Kami akan membantu melaporkan hal tersebut kepada pihak developer/provider.
            </p>
          </section>

          <div className="pt-8 border-t border-gray-800 mt-12 flex flex-col items-center justify-center text-center">
            <p className="text-gray-400 mb-4">Punya pertanyaan mengenai ketentuan transaksi kami?</p>
            <Link href="/contact" className="px-6 py-3 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-colors">
              Hubungi Kami
            </Link>
          </div>

        </div>
      </main>

    </div>
  );
}
