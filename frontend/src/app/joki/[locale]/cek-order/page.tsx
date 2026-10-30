'use client';
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import JokiNavbar from '../components/JokiNavbar';
import JokiFooter from '../components/JokiFooter';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

export default function CekOrderPage() {
  const [invoice, setInvoice] = useState('');
  const [router] = [useRouter()];
  const params = useParams();
  const locale = (params?.locale as string) || 'id-id';
  const [waAdmin, setWaAdmin] = useState('6285123456789');
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');

  const formatWhatsAppNumber = (num: string) => {
    const digits = num.replace(/\D/g, '');
    if (digits.startsWith('0')) {
      return '62' + digits.substring(1);
    }
    return digits.startsWith('62') ? digits : '62' + digits;
  };

  useEffect(() => {
    fetch(`${API_URL}/settings`)
      .then(r => r.ok ? r.json() : Promise.reject(new Error('Settings unavailable')))
      .then(d => { if (d.status === 'success' && d.data.wa_admin) setWaAdmin(formatWhatsAppNumber(d.data.wa_admin)); })
      .catch(() => {
        // Nomor fallback tetap memungkinkan customer menghubungi admin bila settings API sementara tidak tersedia.
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = invoice.trim();
    if (!trimmed) return;

    // Cek dulu ke API: kalau invoice tidak ada, tampilkan error rapi di halaman
    // ini, jangan pindah ke halaman invoice yang isinya "Tidak Ditemukan".
    setChecking(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/joki/order/${encodeURIComponent(trimmed)}`);
      const data = await res.json();
      if (data.status === 'success') {
        router.push(`/joki/${locale}/invoice/${trimmed}`);
        return;
      }
      setError(data.message || 'Nomor invoice tidak ditemukan. Periksa kembali nomor pesananmu.');
    } catch {
      setError('Gagal menghubungi server. Periksa koneksi lalu coba lagi.');
    } finally {
      setChecking(false);
    }
  };

  return (
    <>
      <JokiNavbar />

      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '80px 1rem 2rem',
      }}>
        <div style={{ width: '100%', maxWidth: '480px', textAlign: 'center' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🔍</div>
          <h1 className="joki-section-title" style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>
            Cek Status <span style={{ color: 'var(--mcgg-orange)' }}>Pesanan</span>
          </h1>
          <p style={{ color: 'var(--mcgg-gray-light)', marginBottom: '2rem', fontSize: '0.9rem' }}>
            Masukkan nomor invoice/order ID yang kamu terima saat melakukan pemesanan.
          </p>

          {/* M1 #1 + #2: card pembungkus + grid gap-6 */}
          <form onSubmit={handleSubmit} className="joki-form-container bg-base-100 rounded-2xl shadow-lg border border-base-200 p-6 md:p-8 grid gap-6" style={{ textAlign: 'left' }}>
            <div className="form-control w-full">
              <label className="label"><span className="label-text font-semibold text-base-content/80">Nomor Invoice / Order ID</span></label>
              <input
                type="text"
                className="input input-bordered w-full rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                placeholder="Contoh: JOKI-1234567890-1234"
                value={invoice}
                onChange={e => setInvoice(e.target.value)}
                required
              />
            </div>
            {/* M1 #2.3: error card + loading state tombol */}
            {error && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.6rem',
                  background: 'rgba(239,68,68,0.1)',
                  border: '1px solid rgba(239,68,68,0.3)',
                  borderRadius: '12px',
                  padding: '0.85rem 1rem',
                  color: '#FCA5A5',
                  fontSize: '0.85rem',
                  lineHeight: 1.5,
                }}
              >
                <span style={{ fontSize: '1rem', lineHeight: 1.2 }}>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            {/* M1 #5: CTA gradient + hover lift */}
            <button
              type="submit"
              disabled={checking || !invoice.trim()}
              className="btn btn-primary w-full rounded-xl hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/30 transition-all duration-300"
              style={{
                justifyContent: 'center',
                fontSize: '0.95rem',
                padding: '0.8rem',
                height: 'auto',
                opacity: checking || !invoice.trim() ? 0.6 : 1,
                cursor: checking || !invoice.trim() ? 'not-allowed' : 'pointer',
              }}
            >
              {checking ? '⏳ Memeriksa...' : '🔍 Cek Status Pesanan'}
            </button>
          </form>

          <p style={{ marginTop: '1.5rem', fontSize: '0.8rem', color: 'var(--mcgg-gray)' }}>
            Tidak ingat nomor invoice?{' '}
            <a href={`https://wa.me/${waAdmin}`} style={{ color: 'var(--mcgg-orange-light)', textDecoration: 'none' }}>
              Hubungi admin via WhatsApp
            </a>
          </p>
        </div>
      </div>

      <JokiFooter />
    </>
  );
}
