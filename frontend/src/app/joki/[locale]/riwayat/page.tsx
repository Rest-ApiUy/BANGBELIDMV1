'use client';
import { useEffect, useState, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import JokiNavbar from '../components/JokiNavbar';
import JokiFooter from '../components/JokiFooter';
import { jokiLoginUrl } from '@/lib/bangbelidmLinks';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

interface OrderItem {
  order_id: string;
  produk: string;
  games: string;
  total_pembayaran: number;
  status_pembayaran: string;
  status_pembelian: string;
  worker: string | null;
  created_at: string;
  completed_at: string | null;
  unread_messages: number;
}

function formatRupiah(n: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);
}

function formatDate(d: string) {
  return new Date(d).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
}

const statusColorMap: Record<string, { bg: string; color: string; label: string }> = {
  Pending:  { bg: 'rgba(107,114,128,0.15)', color: '#9CA3AF', label: '⏳ Pending' },
  Proses:   { bg: 'rgba(245,158,11,0.15)',  color: '#FCD34D', label: '🎮 Dikerjakan' },
  Sukses:   { bg: 'rgba(34,197,94,0.15)',   color: '#86EFAC', label: '✅ Selesai' },
  Gagal:    { bg: 'rgba(239,68,68,0.15)',   color: '#FCA5A5', label: '❌ Gagal' },
  Paid:     { bg: 'rgba(34,197,94,0.15)',   color: '#86EFAC', label: '✅ Lunas' },
  Unpaid:   { bg: 'rgba(239,68,68,0.15)',   color: '#FCA5A5', label: '⏳ Belum Bayar' },
  Canceled: { bg: 'rgba(239,68,68,0.15)',   color: '#FCA5A5', label: '❌ Dibatalkan' },
};

function StatusPill({ status }: { status: string }) {
  const s = statusColorMap[status] || { bg: 'rgba(107,114,128,0.15)', color: '#9CA3AF', label: status };
  return (
    <span style={{
      background: s.bg, color: s.color,
      borderRadius: '100px', padding: '0.2rem 0.65rem',
      fontSize: '0.75rem', fontWeight: 600,
      whiteSpace: 'nowrap',
    }}>
      {s.label}
    </span>
  );
}

export default function RiwayatJokiPage() {
  const { data: session, status } = useSession();
  const params = useParams();
  const locale = (params?.locale as string) || 'id-id';

  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    if (status === 'unauthenticated') {
      // jokiLoginUrl() absolut saat joki ada di subdomain — router.push('/login')
      // bakal jadi /joki/id-id/login -> 404.
      window.location.href = jokiLoginUrl(`/joki/${locale}/riwayat`);
    }
  }, [status, locale]);

  // FIX BUG: fetchOrders dulunya dipanggil di useEffect SEBELUM dideklarasi
  // (const belum ter-hoist) → "Cannot access variable before it is declared".
  // Sekarang didefinisikan sebagai useCallback, lalu dipanggil dari effect.
  const fetchOrders = useCallback(async (p: number) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/joki/my-orders?page=${p}`, {
        headers: {
          'Authorization': `Bearer ${session?.user?.accessToken}`,
          'Accept': 'application/json',
        },
      });
      const data = await res.json();
      if (data.status === 'success') {
        setOrders(data.data);
        setLastPage(data.meta.last_page);
        setTotal(data.meta.total);
      } else {
        setError('Gagal memuat riwayat.');
      }
    } catch {
      setError('Koneksi gagal.');
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (status !== 'authenticated') return;
    fetchOrders(page);
  }, [status, page, fetchOrders]);

  if (status === 'loading' || (status === 'unauthenticated')) {
    return (
      <>
        <JokiNavbar />
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <p style={{ color: 'var(--mcgg-gray-light)' }}>
            {status === 'loading' ? 'Memuat sesi...' : 'Mengarahkan ke login...'}
          </p>
        </div>
      </>
    );
  }

  return (
    <>
      <JokiNavbar />

      <div style={{ paddingTop: '80px', minHeight: '100vh', padding: '100px 1rem 3rem', maxWidth: '900px', margin: '0 auto' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h1 className="joki-section-title" style={{ textAlign: 'left', fontSize: '1.8rem', marginBottom: '0.3rem' }}>
            📋 Riwayat <span style={{ color: 'var(--mcgg-orange)' }}>Joki Saya</span>
          </h1>
          <p style={{ color: 'var(--mcgg-gray-light)', fontSize: '0.9rem' }}>
            Total {total} pesanan • Halaman {page} dari {lastPage}
          </p>
        </div>

        {error && (
          <div style={{
            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: '10px', padding: '1rem', color: '#FCA5A5', marginBottom: '1.5rem',
          }}>
            ❌ {error}
          </div>
        )}

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[1, 2, 3].map(i => (
              <div key={i} style={{
                background: 'var(--mcgg-dark-3)', borderRadius: '14px', height: '100px',
                border: '1px solid rgba(124,93,250,0.1)', animation: 'pulse 1.5s infinite',
              }} />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '4rem 2rem',
            background: 'var(--mcgg-dark-3)', borderRadius: '16px',
            border: '1px solid rgba(124,93,250,0.15)',
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎮</div>
            <h3 style={{ fontFamily: 'var(--font-gaming)', marginBottom: '0.5rem' }}>Belum Ada Pesanan</h3>
            <p style={{ color: 'var(--mcgg-gray-light)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              Kamu belum pernah memesan joki MCGG.
            </p>
            <Link href={`/joki/${locale}#paket`} className="btn-mcgg btn-mcgg-primary">
              🚀 Lihat Paket Joki
            </Link>
          </div>
        ) : (
          <>
            {/* M1 #4: tabel riwayat dibungkus card + zebra & row-hover */}
            <div className="overflow-x-auto rounded-xl border border-base-200 shadow-sm bg-base-100">
            <table className="table table-zebra w-full">
              <thead className="bg-base-200/50 text-base-content text-sm uppercase">
                <tr>
                  <th>Pesanan</th>
                  <th>Status</th>
                  <th>Total</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order.order_id} className="hover">
                    <td>
                      <div style={{ fontFamily: 'var(--font-gaming)', fontWeight: 700, fontSize: '0.95rem', color: 'var(--mcgg-white)' }}>
                        {order.produk}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--mcgg-gray)' }}>
                        {order.order_id} • {formatDate(order.created_at)}
                      </div>
                      {order.worker && (
                        <div style={{ fontSize: '0.72rem', color: 'var(--mcgg-gray)' }}>
                          Worker: {order.worker}
                        </div>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        <StatusPill status={order.status_pembayaran} />
                        <StatusPill status={order.status_pembelian} />
                      </div>
                    </td>
                    <td style={{ fontFamily: 'var(--font-gaming)', color: 'var(--mcgg-gold)', fontWeight: 700, whiteSpace: 'nowrap' }}>
                      {formatRupiah(order.total_pembayaran)}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                        <Link
                          href={`/joki/${locale}/invoice/${order.order_id}`}
                          className="btn btn-outline btn-sm rounded-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-300"
                        >
                          Detail
                        </Link>
                        <Link
                          href={`/joki/${locale}/chat/${order.order_id}`}
                          className="btn btn-primary btn-sm rounded-xl hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/30 transition-all duration-300"
                          style={{ position: 'relative' }}
                        >
                          💬 Chat
                          {order.unread_messages > 0 && (
                            <span style={{
                              position: 'absolute', top: '-6px', right: '-6px',
                              background: '#EF4444', color: 'white',
                              borderRadius: '50%', width: '18px', height: '18px',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: '0.65rem', fontWeight: 700,
                            }}>
                              {order.unread_messages}
                            </span>
                          )}
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}

        {/* Pagination */}
        {lastPage > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', marginTop: '2rem' }}>
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="btn btn-outline rounded-xl"
            >
              ← Prev
            </button>
            <span style={{ padding: '0.5rem 1rem', color: 'var(--mcgg-gray-light)', fontSize: '0.9rem', alignSelf: 'center' }}>
              {page} / {lastPage}
            </span>
            <button
              onClick={() => setPage(p => Math.min(lastPage, p + 1))}
              disabled={page === lastPage}
              className="btn btn-primary rounded-xl"
            >
              Next →
            </button>
          </div>
        )}
      </div>

      <JokiFooter />
    </>
  );
}
