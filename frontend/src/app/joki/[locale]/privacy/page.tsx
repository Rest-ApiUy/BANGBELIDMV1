'use client';
import { useParams } from 'next/navigation';
import JokiNavbar from '../components/JokiNavbar';
import JokiFooter from '../components/JokiFooter';

export default function PrivacyPage() {
  const params = useParams();
  const locale = (params?.locale as string) || 'id-id';

  return (
    <>
      <JokiNavbar />
      <div style={{ paddingTop: '100px', minHeight: '100vh', padding: '100px 1rem 3rem', maxWidth: '800px', margin: '0 auto', color: 'var(--mcgg-gray-light)', lineHeight: 1.6 }}>
        <h1 style={{ fontFamily: 'var(--font-gaming)', color: 'var(--mcgg-white)', fontSize: '2rem', marginBottom: '1.5rem' }}>Kebijakan Privasi Joki</h1>
        <p style={{ marginBottom: '1.5rem' }}>Pembaruan Terakhir: September 2026</p>
        
        <h2 style={{ color: 'var(--mcgg-white)', fontSize: '1.2rem', marginTop: '2rem', marginBottom: '0.5rem' }}>1. Data yang Dikumpulkan</h2>
        <p style={{ marginBottom: '1rem' }}>Kami mengumpulkan email game, password game, catatan tambahan, email kontak, dan nomor WhatsApp untuk keperluan pengerjaan joki.</p>
        
        <h2 style={{ color: 'var(--mcgg-white)', fontSize: '1.2rem', marginTop: '2rem', marginBottom: '0.5rem' }}>2. Enkripsi Keamanan</h2>
        <p style={{ marginBottom: '1rem' }}>Password game Anda <strong>dienkripsi</strong> menggunakan algoritma aman (AES-256) di server kami. Staf reguler tidak dapat melihatnya.</p>
        
        <h2 style={{ color: 'var(--mcgg-white)', fontSize: '1.2rem', marginTop: '2rem', marginBottom: '0.5rem' }}>3. Akses Data</h2>
        <p style={{ marginBottom: '1rem' }}>Data kredensial hanya dapat diakses oleh Admin sistem dan <strong>Penjoki (Worker)</strong> yang telah ditugaskan khusus untuk mengerjakan pesanan Anda. Data ini digunakan murni untuk login game.</p>
        
        <h2 style={{ color: 'var(--mcgg-white)', fontSize: '1.2rem', marginTop: '2rem', marginBottom: '0.5rem' }}>4. Penghapusan Data</h2>
        <p style={{ marginBottom: '1rem' }}>Setelah pesanan selesai dan disetujui, kami menyarankan Anda mengganti password game. Data password terenkripsi Anda di database akan tetap ada sebagai log historis terenkripsi, tetapi akses dekripsi bagi worker akan dicabut secara otomatis.</p>
      </div>
      <JokiFooter />
    </>
  );
}
