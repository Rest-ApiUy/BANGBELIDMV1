'use client';
import { useEffect, useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import JokiNavbar from '../components/JokiNavbar';
import JokiFooter from '../components/JokiFooter';
import { jokiLoginUrl, resolveBangbelidmOrigin } from '@/lib/bangbelidmLinks';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

interface ProfilData {
  user: { id: number; nama: string; email: string; whatsapp: string | null };
  stats: { total: number; pending: number; proses: number; sukses: number; gagal: number };
  total_spent: number;
  recent_orders: Array<{
    order_id: string;
    produk: string;
    total_pembayaran: number;
    status_pembayaran: string;
    status_pembelian: string;
    created_at: string;
  }>;
}

function formatRupiah(n: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);
}
function formatDate(d: string) {
  return new Date(d).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
}

const statusColorMap: Record<string, { bg: string; color: string; label: string }> = {
  Pending: { bg: 'rgba(107,114,128,0.15)', color: '#9CA3AF', label: '⏳ Pending' },
  Proses:  { bg: 'rgba(245,158,11,0.15)',  color: '#FCD34D', label: '🎮 Dikerjakan' },
  Sukses:  { bg: 'rgba(34,197,94,0.15)',   color: '#86EFAC', label: '✅ Selesai' },
  Gagal:   { bg: 'rgba(239,68,68,0.15)',   color: '#FCA5A5', label: '❌ Gagal' },
  Paid:    { bg: 'rgba(34,197,94,0.15)',   color: '#86EFAC', label: '✅ Lunas' },
  Unpaid:  { bg: 'rgba(239,68,68,0.15)',   color: '#FCA5A5', label: '⏳ Belum Bayar' },
};

function StatusPill({ status }: { status: string }) {
  const s = statusColorMap[status] || { bg: 'rgba(107,114,128,0.15)', color: '#9CA3AF', label: status };
  return <span style={{ background: s.bg, color: s.color, borderRadius: '100px', padding: '0.15rem 0.6rem', fontSize: '0.72rem', fontWeight: 600, whiteSpace: 'nowrap' }}>{s.label}</span>;
}

export default function ProfilJokiPage() {
  const { data: session, status } = useSession();
  const params = useParams();
  const locale = (params?.locale as string) || 'id-id';

  const [data, setData] = useState<ProfilData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);
  const [bangbelidmHome, setBangbelidmHome] = useState<string | null>(null);

  useEffect(() => {
    setBangbelidmHome(resolveBangbelidmOrigin());
  }, []);

  useEffect(() => {
    if (status === 'unauthenticated') {
      // jokiLoginUrl() menghasilkan URL absolut saat joki ada di subdomain —
      // router.push('/login') akan jadi /joki/id-id/login -> 404.
      window.location.href = jokiLoginUrl(`/joki/${locale}/profil`);
    }
  }, [status, locale]);

  useEffect(() => {
    if (status !== 'authenticated' || !session?.user?.accessToken) return;
    (async () => {
      try {
        const res = await fetch(`${API_URL}/joki/profil`, {
          headers: { 'Authorization': `Bearer ${session.user.accessToken}`, 'Accept': 'application/json' },
        });
        const j = await res.json();
        if (j.status === 'success') setData(j.data);
        else setError(j.message || 'Gagal memuat profil.');
      } catch {
        setError('Koneksi gagal.');
      } finally {
        setLoading(false);
      }
    })();
  }, [status, session]);

  const handleLogout = async () => {
    setLoggingOut(true);
    // Invalidate token Sanctum di backend dulu — tanpa ini Bearer token tetap
    // aktif di DB meski user sudah logout dari frontend.
    try {
      const token = session?.user?.accessToken;
      if (token) {
        await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'}/auth/logout`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Accept': 'application/json',
            },
          }
        );
      }
    } catch {}
    try {
      await fetch('/api/custom-logout', { method: 'POST' });
    } catch {}
    await signOut({ callbackUrl: '/' });
  };

  // Loading state
  if (status === 'loading' || (status === 'unauthenticated')) {
    return (
      <>
        <JokiNavbar />
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: '64px' }}>
          <p style={{ color: 'var(--mcgg-gray-light)' }}>{status === 'loading' ? 'Memuat sesi...' : 'Mengarahkan ke login...'}</p>
        </div>
      </>
    );
  }

  return (
    <>
      <JokiNavbar />

      <div style={{ paddingTop: '100px', minHeight: '100vh', padding: '100px 1rem 3rem', maxWidth: '900px', margin: '0 auto' }}>

        {/* Title */}
        <h1 className="joki-section-title" style={{ textAlign: 'left', fontSize: '1.8rem', marginBottom: '0.3rem' }}>
          🎮 Dashboard <span style={{ color: 'var(--mcgg-orange)' }}>Profil Joki</span>
        </h1>
        <p style={{ color: 'var(--mcgg-gray-light)', fontSize: '0.9rem', marginBottom: '2rem' }}>
          Akun BangBeliDM — dipakai juga untuk layanan joki McGogoy.
        </p>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ background: 'var(--mcgg-dark-3)', borderRadius: '16px', height: '120px', animation: 'pulse 1.5s infinite' }} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '1rem' }}>
              {[1,2,3,4].map(i => (
                <div key={i} style={{ background: 'var(--mcgg-dark-3)', borderRadius: '12px', height: '80px', animation: 'pulse 1.5s infinite' }} />
              ))}
            </div>
          </div>
        ) : error ? (
          <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '12px', padding: '2rem', textAlign: 'center', color: '#FCA5A5' }}>
            ❌ {error}
          </div>
        ) : data && (
          <>
            {/* === Profile Card — glass + rounded-2xl === */}
            <div style={{
              background: 'linear-gradient(135deg, var(--mcgg-dark-3) 0%, rgba(124,93,250,0.08) 100%)',
              border: '1px solid rgba(124,93,250,0.2)',
              borderRadius: '16px',
              padding: '1.75rem',
              marginBottom: '1.5rem',
              boxShadow: '0 8px 30px rgba(0,0,0,0.25)',
              display: 'flex',
              gap: '1.5rem',
              alignItems: 'center',
              flexWrap: 'wrap',
            }}>
              {/* Avatar */}
              <div style={{
                width: '72px', height: '72px', borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--mcgg-purple), var(--mcgg-purple-dark))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '2rem', fontWeight: 700, color: 'white',
                boxShadow: '0 0 20px rgba(124,93,250,0.5)',
                flexShrink: 0,
              }}>
                {(data.user.nama || 'U')[0].toUpperCase()}
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: '180px' }}>
                <div style={{ fontFamily: 'var(--font-gaming)', fontSize: '1.35rem', fontWeight: 700, color: 'var(--mcgg-white)' }}>
                  {data.user.nama}
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--mcgg-gray-light)', marginTop: '0.2rem' }}>
                  📧 {data.user.email}
                </div>
                {data.user.whatsapp && (
                  <div style={{ fontSize: '0.85rem', color: 'var(--mcgg-gray-light)', marginTop: '0.15rem' }}>
                    📱 {data.user.whatsapp}
                  </div>
                )}
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                  background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.25)',
                  borderRadius: '100px', padding: '0.15rem 0.7rem',
                  fontSize: '0.72rem', color: '#86EFAC', fontWeight: 600,
                  marginTop: '0.5rem',
                }}>
                  ● Akun Aktif
                </div>
              </div>

              {/* Logout Button */}
              <button
                onClick={handleLogout}
                disabled={loggingOut}
                style={{
                  background: loggingOut ? 'rgba(239,68,68,0.08)' : 'rgba(239,68,68,0.12)',
                  border: '1px solid rgba(239,68,68,0.3)',
                  borderRadius: '12px',
                  padding: '0.6rem 1.25rem',
                  color: '#FCA5A5',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  cursor: loggingOut ? 'not-allowed' : 'pointer',
                  opacity: loggingOut ? 0.6 : 1,
                  transition: 'all 0.2s',
                  whiteSpace: 'nowrap',
                }}
              >
                {loggingOut ? '⏳ Logout...' : '🚪 Logout'}
              </button>
            </div>

            {/* === Stats Grid — 4 cards === */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
              {[
                { label: 'Total Pesanan', value: data.stats.total, icon: '📦', bg: 'rgba(124,93,250,0.12)', border: 'rgba(124,93,250,0.25)', color: 'var(--mcgg-purple-light)' },
                { label: 'Sedang Joki',   value: data.stats.proses, icon: '🎮', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.25)', color: '#FCD34D' },
                { label: 'Selesai',       value: data.stats.sukses, icon: '✅', bg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.25)', color: '#86EFAC' },
                { label: 'Total Belanja', value: formatRupiah(data.total_spent), icon: '💰', bg: 'rgba(255,215,0,0.08)', border: 'rgba(255,215,0,0.2)', color: 'var(--mcgg-gold-light)' },
              ].map(s => (
                <div key={s.label} style={{
                  background: 'var(--mcgg-dark-3)',
                  border: `1px solid ${s.border}`,
                  borderRadius: '14px',
                  padding: '1.25rem',
                  textAlign: 'center',
                }}>
                  <div style={{ fontSize: '1.5rem', marginBottom: '0.35rem' }}>{s.icon}</div>
                  <div style={{ fontFamily: 'var(--font-gaming)', fontSize: s.label === 'Total Belanja' ? '0.95rem' : '1.5rem', fontWeight: 700, color: s.color }}>
                    {typeof s.value === 'number' ? s.value : s.value}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--mcgg-gray)', marginTop: '0.2rem' }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* === Recent Orders === */}
            {/* M1 #1: card pembungkus */}
            <div className="bg-base-100 rounded-2xl shadow-lg border border-base-200 p-6 md:p-8" style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 style={{ fontFamily: 'var(--font-gaming)', fontSize: '1.1rem' }}>Riwayat Terbaru</h2>
                <Link href={`/joki/${locale}/riwayat`} style={{ fontSize: '0.8rem', color: 'var(--mcgg-purple-light)', textDecoration: 'none' }}>
                  Lihat semua →
                </Link>
              </div>

              {data.recent_orders.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--mcgg-gray-light)', fontSize: '0.9rem' }}>
                  Belum ada pesanan joki.
                  <Link href={`/joki/${locale}#paket`} className="btn-mcgg btn-mcgg-primary" style={{ display: 'inline-flex', marginLeft: '0.75rem', padding: '0.4rem 1rem', fontSize: '0.82rem' }}>
                    🚀 Order Joki
                  </Link>
                </div>
              ) : (
                <>
                  {/* M1 #4: tabel zebra + row-hover */}
                  <div className="overflow-x-auto rounded-xl border border-base-200 shadow-sm bg-base-100">
                  <table className="table table-zebra w-full">
                    <thead className="bg-base-200/50 text-base-content text-sm uppercase">
                      <tr>
                        <th>Pesanan</th>
                        <th>Status</th>
                        <th className="text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.recent_orders.map(o => (
                        <tr key={o.order_id} className="hover">
                          <td>
                            <Link
                              href={`/joki/${locale}/invoice/${o.order_id}`}
                              style={{ textDecoration: 'none', color: 'inherit', display: 'flex', alignItems: 'center', gap: '0.75rem' }}
                            >
                              <span style={{ fontSize: '1.3rem' }}>🎮</span>
                              <span style={{ minWidth: 0 }}>
                                <span style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, color: 'var(--mcgg-white)' }}>{o.produk}</span>
                                <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--mcgg-gray)' }}>{o.order_id} • {formatDate(o.created_at)}</span>
                              </span>
                            </Link>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                              <StatusPill status={o.status_pembayaran} />
                              <StatusPill status={o.status_pembelian} />
                            </div>
                          </td>
                          <td className="text-right" style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--mcgg-gold-light)', whiteSpace: 'nowrap' }}>
                            {formatRupiah(o.total_pembayaran)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  </div>
                </>
              )}
            </div>

            {/* Quick Actions */}
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Link href={`/joki/${locale}#paket`} className="btn-mcgg btn-mcgg-primary" style={{ flex: 1, justifyContent: 'center', minWidth: '140px' }}>
                🚀 Order Joki Lagi
              </Link>
              <Link href={`/joki/${locale}/riwayat`} className="btn-mcgg btn-mcgg-outline" style={{ flex: 1, justifyContent: 'center', minWidth: '140px' }}>
                📋 Lihat Semua Riwayat
              </Link>
              <Link
                href={bangbelidmHome || '/'}
                target="_blank"
                rel="noreferrer"
                className="btn-mcgg btn-mcgg-outline"
                style={{ flex: 1, justifyContent: 'center', minWidth: '140px', textDecoration: 'none' }}
              >
                🏪 BangBeliDM
              </Link>
            </div>
          </>
        )}
      </div>

      <JokiFooter />
    </>
  );
}
