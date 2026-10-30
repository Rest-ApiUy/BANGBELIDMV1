'use client';
import { useParams } from 'next/navigation';
import JokiNavbar from '../components/JokiNavbar';
import JokiFooter from '../components/JokiFooter';

export default function TermsPage() {
  const params = useParams();
  const locale = (params?.locale as string) || 'id-id';

  return (
    <>
      <JokiNavbar />
      <div style={{ paddingTop: '100px', minHeight: '100vh', padding: '100px 1rem 3rem', maxWidth: '800px', margin: '0 auto', color: 'var(--mcgg-gray-light)', lineHeight: 1.6 }}>
        <h1 style={{ fontFamily: 'var(--font-gaming)', color: 'var(--mcgg-white)', fontSize: '2rem', marginBottom: '1.5rem' }}>Syarat & Ketentuan Layanan Joki</h1>
        <p style={{ marginBottom: '1.5rem' }}>Pembaruan Terakhir: September 2026</p>
        
        <h2 style={{ color: 'var(--mcgg-white)', fontSize: '1.2rem', marginTop: '2rem', marginBottom: '0.5rem' }}>1. Definisi Layanan</h2>
        <p style={{ marginBottom: '1rem' }}>Layanan joki McGogoy adalah jasa untuk menaikkan rank akun game Magic Chess sesuai paket yang dipilih.</p>
        
        <h2 style={{ color: 'var(--mcgg-white)', fontSize: '1.2rem', marginTop: '2rem', marginBottom: '0.5rem' }}>2. Pembayaran & Refund</h2>
        <p style={{ marginBottom: '1rem' }}>Semua pembayaran bersifat final. Refund hanya dapat diajukan jika proses joki gagal diselesaikan dalam waktu 1x24 jam dari estimasi target, dengan bukti yang valid.</p>
        
        <h2 style={{ color: 'var(--mcgg-white)', fontSize: '1.2rem', marginTop: '2rem', marginBottom: '0.5rem' }}>3. Tanggung Jawab Customer</h2>
        <p style={{ marginBottom: '1rem' }}>Customer wajib memberikan data akun yang benar. <strong>Dilarang keras</strong> login atau memainkan akun (menabrak) saat status joki sedang dikerjakan. Pelanggaran ini dapat menyebabkan pesanan dianggap selesai (hangus) tanpa refund.</p>
        
        <h2 style={{ color: 'var(--mcgg-white)', fontSize: '1.2rem', marginTop: '2rem', marginBottom: '0.5rem' }}>4. Batas Tanggung Jawab McGogoy</h2>
        <p style={{ marginBottom: '1rem' }}>Kami bekerja secara profesional dan menjamin keamanan akun. Namun, kami tidak bertanggung jawab atas sanksi/banned dari developer game jika sistem game mendeteksi anomali login berbeda perangkat yang diluar kendali kami.</p>
      </div>
      <JokiFooter />
    </>
  );
}
