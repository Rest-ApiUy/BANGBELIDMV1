'use client';
import { useCallback, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import JokiNavbar from '../components/JokiNavbar';
import JokiFooter from '../components/JokiFooter';
import { jokiLoginUrl } from '@/lib/bangbelidmLinks';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

interface ChatOrder {
  order_id: string;
  produk: string;
  worker: string | null;
  status_pembayaran: string;
  status_pembelian: string;
  created_at: string;
  unread_messages: number;
}

function formatDate(d: string) {
  return new Date(d).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
}

/**
 * Hub "Chat Penjoki": daftar pesanan milik user yang bisa dibuka chat-nya.
 * Tanpa halaman ini, tautan navbar /joki/[locale]/chat jatuh ke 404.
 */
export default function ChatHubPage() {
  const { data: session, status } = useSession();
  const params = useParams();
  const locale = (params?.locale as string) || 'id-id';

  const [orders, setOrders] = useState<ChatOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (status === 'unauthenticated') {
      window.location.href = jokiLoginUrl(`/joki/${locale}/chat`);
    }
  }, [status, locale]);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/joki/my-orders`, {
        headers: {
          'Authorization': `Bearer ${session?.user?.accessToken}`,
          'Accept': 'application/json',
        },
      });
      const data = await res.json();
      if (data.status === 'success') {
        setOrders(data.data);
      } else {
        setError('Gagal memuat daftar chat.');
      }
    } catch {
      setError('Koneksi gagal.');
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (status === 'authenticated') fetchOrders();
  }, [status, fetchOrders]);

  if (status === 'loading' || status === 'unauthenticated') {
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

  const totalUnread = orders.reduce((a, o) => a + (o.unread_messages || 0), 0);

  return (
    <>
      <JokiNavbar />

      <div style={{ paddingTop: '80px', minHeight: '100vh', padding: '100px 1rem 3rem', maxWidth: '900px', margin: '0 auto' }}>
        <h1 className="joki-section-title" style={{ textAlign: 'left', fontSize: '1.8rem', marginBottom: '0.3rem' }}>
          💬 Chat <span style={{ color: 'var(--mcgg-orange)' }}>Penjoki</span>
        </h1>
        <p style={{ color: 'var(--mcgg-gray-light)', fontSize: '0.9rem', marginBottom: '2rem' }}>
          {totalUnread > 0 ? `Ada ${totalUnread} pesan belum dibaca • ` : ''}
          Pilih pesanan untuk chat dengan penjoki yang mengerjakan joki kamu.
        </p>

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
                background: 'var(--mcgg-dark-3)', borderRadius: '14px', height: '90px',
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
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>💬</div>
            <h3 style={{ fontFamily: 'var(--font-gaming)', marginBottom: '0.5rem' }}>Belum Ada Chat</h3>
            <p style={{ color: 'var(--mcgg-gray-light)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              Order joki dulu, lalu chat dengan penjokimu di sini.
            </p>
            <Link href={`/joki/${locale}#paket`} className="btn-mcgg btn-mcgg-primary">
              🚀 Lihat Paket Joki
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-base-200 shadow-sm bg-base-100">
            <table className="table table-zebra w-full">
              <thead className="bg-base-200/50 text-base-content text-sm uppercase">
                <tr>
                  <th>Pesanan</th>
                  <th>Penjoki</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order.order_id} className="hover">
                    <td>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--mcgg-white)' }}>
                        {order.produk}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--mcgg-gray)' }}>
                        {order.order_id} • {formatDate(order.created_at)}
                      </div>
                      {order.unread_messages > 0 && (
                        <span style={{
                          display: 'inline-block', marginTop: '0.3rem',
                          background: '#EF4444', color: 'white',
                          borderRadius: '100px', padding: '0.1rem 0.6rem',
                          fontSize: '0.7rem', fontWeight: 700,
                        }}>
                          {order.unread_messages} pesan baru
                        </span>
                      )}
                    </td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--mcgg-gray-light)' }}>
                      {order.worker ? `🎮 ${order.worker}` : '⏳ Menunggu worker'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Link
                          href={`/joki/${locale}/chat/${order.order_id}`}
                          className="btn btn-primary btn-sm rounded-xl hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/30 transition-all duration-300"
                        >
                          💬 Buka Chat
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <JokiFooter />
    </>
  );
}
