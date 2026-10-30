'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import JokiNavbar from '../components/JokiNavbar';
import JokiFooter from '../components/JokiFooter';

const faqs = [
  { q: 'Apakah akun saya aman?', a: 'Ya, data akun Anda dienkripsi dengan standar keamanan tinggi. Hanya worker yang sudah terverifikasi oleh McGogoy yang dapat mengakses akun Anda selama proses joki.' },
  { q: 'Berapa lama estimasi pengerjaan?', a: 'Sesuai estimasi di paket, bisa lebih cepat tergantung kondisi. Tim kami bekerja 24/7 untuk penyelesaian maksimal.' },
  { q: 'Bagaimana cara bayar?', a: 'Tersedia QRIS, Transfer Bank, E-Wallet via Tripay, atau Saldo BTOKEN. Pilih yang paling mudah untuk Anda.' },
  { q: 'Apa yang dimaksud garansi naik?', a: 'Jika Anda gagal naik sesuai target, kami akan refund penuh atau mengerjakan ulang tanpa biaya tambahan.' },
  { q: 'Apakah akun bisa kena banned?', a: 'Risiko minimal. Kami menggunakan metode aman dan berpengalaman dalam bermain game yang tidak melanggar aturan.' },
  { q: 'Boleh main selama joki berlangsung?', a: 'Tidak disarankan, karena bisa ganggu proses atau terjadi konflik login. Tunggu sampai selesai untuk hasil maksimal.' },
  { q: 'Bagaimana cara cek status pesanan?', a: 'Masukkan nomor invoice Anda di halaman "Cek Pesanan". Kami akan tampilkan progress real-time.' },
  { q: 'Apakah ada promo atau diskon?', a: 'Cek Telegram atau WhatsApp admin kami untuk info promo terbaru dan penawaran khusus.' },
  { q: 'Bagaimana cara refund?', a: 'Hubungi admin via WhatsApp. Proses refund ditangani dalam waktu 1x24 jam.' },
  { q: 'Apakah bisa request hero atau strategi?', a: 'Ya, isi di kolom "Request / Catatan Khusus" saat order. Tim kami akan berusaha mengikuti preferensi Anda.' },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ borderBottom: '1px solid rgba(255,107,0,0.1)', paddingBottom: '1rem', marginBottom: '1rem' }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{ background: 'none', border: 'none', color: 'white', width: '100%', textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', fontSize: '0.95rem', fontWeight: 600, gap: '1rem', padding: '0.5rem 0' }}
      >
        <span>{q}</span>
        <span style={{ color: 'var(--mcgg-orange)', fontSize: '1.2rem', flexShrink: 0 }}>{open ? '−' : '+'}</span>
      </button>
      {open && <p style={{ color: 'var(--mcgg-gray-light)', fontSize: '0.875rem', marginTop: '0.5rem', lineHeight: 1.7 }}>{a}</p>}
    </div>
  );
}

export default function FaqPage() {
  const params = useParams();
  const locale = (params?.locale as string) || 'id-id';

  return (
    <>
      <JokiNavbar />
      <div style={{ paddingTop: '80px', minHeight: '100vh', padding: '100px 1rem 3rem', maxWidth: '760px', margin: '0 auto' }}>
        <h1 className="joki-section-title" style={{ textAlign: 'left', fontSize: '2rem', marginBottom: '0.5rem' }}>
          FAQ <span style={{ color: 'var(--mcgg-orange)' }}>McGogoy</span>
        </h1>
        <p style={{ color: 'var(--mcgg-gray-light)', marginBottom: '2rem' }}>Pertanyaan yang sering ditanyakan seputar layanan Joki McGogoy.</p>
        {/* M1 #1: card pembungkus daftar FAQ */}
        <div className="bg-base-100 rounded-2xl shadow-lg border border-base-200 p-6 md:p-8">
          {faqs.map((f, i) => <FaqItem key={i} q={f.q} a={f.a} />)}
        </div>
        <div style={{ textAlign: 'center', marginTop: '2rem', display: 'flex', gap: '0.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href={`/joki/${locale}`} className="btn-mcgg btn-mcgg-primary">
            ← Kembali ke Beranda
          </Link>
          <Link href={`/joki/${locale}/terms`} className="btn-mcgg btn-mcgg-outline">
            📄 Syarat & Ketentuan
          </Link>
          <Link href={`/joki/${locale}/privacy`} className="btn-mcgg btn-mcgg-outline">
            🔒 Kebijakan Privasi
          </Link>
        </div>
      </div>
      <JokiFooter />
    </>
  );
}
