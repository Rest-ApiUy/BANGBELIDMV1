'use client';
import { useEffect, useState, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import JokiNavbar from '../../components/JokiNavbar';
import { jokiLoginUrl } from '@/lib/bangbelidmLinks';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

interface Message {
  id: number;
  sender_type: 'customer' | 'worker' | 'system';
  sender_name: string;
  pesan: string;
  dibaca: boolean;
  created_at: string;
}

interface OrderInfo {
  order_id: string;
  produk: string;
  status_pembelian: string;
  worker: string | null;
}

function formatTime(d: string) {
  return new Date(d).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' });
}

export default function ChatJokiPage() {
  const { data: session, status } = useSession();
  const params = useParams();
  const locale = (params?.locale as string) || 'id-id';
  const invoice = params?.invoice as string;

  const [messages, setMessages] = useState<Message[]>([]);
  const [orderInfo, setOrderInfo] = useState<OrderInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [inputMsg, setInputMsg] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      // jokiLoginUrl() absolut saat joki ada di subdomain — router.push('/login')
      // bakal jadi /joki/id-id/login -> 404.
      window.location.href = jokiLoginUrl(`/joki/${locale}/chat/${invoice}`);
    }
  }, [status, locale, invoice]);

  const fetchMessages = async (silent = false) => {
    if (!session?.user?.accessToken) return;
    if (!silent) setLoading(true);
    try {
      const res = await fetch(`${API_URL}/joki/chat/${invoice}`, {
        headers: {
          'Authorization': `Bearer ${session.user.accessToken}`,
          'Accept': 'application/json',
        },
      });
      const data = await res.json();
      if (data.status === 'success') {
        setMessages(data.data);
        setOrderInfo(data.order);
      } else {
        setError(data.message || 'Pesanan tidak ditemukan atau bukan milik Anda.');
      }
    } catch {
      setError('Koneksi gagal.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === 'authenticated') {
      fetchMessages();
      // Polling setiap 10 detik
      pollRef.current = setInterval(() => fetchMessages(true), 10000);
    }
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [status, session]);

  // Auto-scroll to bottom on new message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const msg = inputMsg.trim();
    if (!msg || sending) return;

    setSending(true);
    setInputMsg('');
    try {
      const res = await fetch(`${API_URL}/joki/chat/${invoice}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.user?.accessToken}`,
        },
        body: JSON.stringify({ pesan: msg }),
      });
      const data = await res.json();
      if (data.status === 'success') {
        setMessages(prev => [...prev, data.data]);
      }
    } catch {
      setInputMsg(msg); // kembalikan pesan jika gagal kirim
    } finally {
      setSending(false);
    }
  };

  if (status === 'loading' || status === 'unauthenticated') {
    return (
      <>
        <JokiNavbar />
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <p style={{ color: 'var(--mcgg-gray-light)' }}>Memuat...</p>
        </div>
      </>
    );
  }

  return (
    <>
      <JokiNavbar />

      <div style={{
        paddingTop: '64px',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        maxWidth: '720px',
        margin: '0 auto',
      }}>
        {/* Header chat */}
        <div 
          className="sticky top-[64px] z-10 bg-base-100/90 backdrop-blur shadow-sm border-b border-base-200 px-5 py-3 flex items-center gap-3"
        >
          <Link
            href={`/joki/${locale}/riwayat`}
            style={{ color: 'var(--mcgg-gray-light)', textDecoration: 'none', fontSize: '1.1rem', lineHeight: 1 }}
          >
            ←
          </Link>
          <div style={{
            width: '36px', height: '36px', borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--mcgg-purple), var(--mcgg-purple-dark))',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem',
          }}>
            🎮
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: 'var(--font-gaming)', fontWeight: 700, fontSize: '0.95rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {orderInfo?.produk || 'Chat Penjoki'}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--mcgg-gray-light)' }}>
              {orderInfo?.worker ? `Worker: ${orderInfo.worker}` : 'Menunggu worker di-assign'} • {orderInfo?.order_id}
            </div>
          </div>
          <Link
            href={`/joki/${locale}/invoice/${invoice}`}
            className="btn-mcgg btn-mcgg-outline"
            style={{ padding: '0.3rem 0.75rem', fontSize: '0.78rem', whiteSpace: 'nowrap' }}
          >
            Detail Order
          </Link>
        </div>

        {/* Messages area */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: '1.25rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
          minHeight: 'calc(100vh - 200px)',
        }}>
          {loading ? (
            <div style={{ textAlign: 'center', color: 'var(--mcgg-gray-light)', padding: '4rem' }}>
              Memuat percakapan...
            </div>
          ) : error ? (
            <div style={{
              background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: '12px', padding: '2rem', textAlign: 'center', color: '#FCA5A5',
            }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>😕</div>
              <p>{error}</p>
              <Link href={`/joki/${locale}/riwayat`} className="btn-mcgg btn-mcgg-outline" style={{ marginTop: '1rem', display: 'inline-flex' }}>
                ← Riwayat
              </Link>
            </div>
          ) : messages.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--mcgg-gray-light)', padding: '3rem', fontSize: '0.9rem' }}>
              <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>💬</div>
              Belum ada pesan. Mulai percakapan dengan penjoki!
            </div>
          ) : (
            messages.map(msg => {
              const isMe = msg.sender_type === 'customer';
              const isSystem = msg.sender_type === 'system';

              if (isSystem) {
                return (
                  <div key={msg.id} style={{ textAlign: 'center' }}>
                    <span style={{
                      background: 'rgba(124,93,250,0.1)', border: '1px solid rgba(124,93,250,0.2)',
                      borderRadius: '100px', padding: '0.25rem 1rem',
                      fontSize: '0.75rem', color: 'var(--mcgg-purple-light)',
                    }}>
                      🤖 {msg.pesan}
                    </span>
                  </div>
                );
              }

              return (
                <div key={msg.id} style={{
                  display: 'flex',
                  flexDirection: isMe ? 'row-reverse' : 'row',
                  gap: '0.5rem',
                  alignItems: 'flex-end',
                }}>
                  {/* Avatar */}
                  <div style={{
                    width: '30px', height: '30px', borderRadius: '50%', flexShrink: 0,
                    background: isMe
                      ? 'linear-gradient(135deg, var(--mcgg-purple), var(--mcgg-purple-dark))'
                      : 'linear-gradient(135deg, var(--mcgg-gold-dark), var(--mcgg-gold))',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.75rem', fontWeight: 700, color: 'white',
                  }}>
                    {isMe ? (session?.user?.name?.[0] || 'U').toUpperCase() : (msg.sender_name?.[0] || 'W').toUpperCase()}
                  </div>

                  {/* Bubble */}
                  <div style={{ maxWidth: '75%' }}>
                    {!isMe && (
                      <div style={{ fontSize: '0.7rem', color: 'var(--mcgg-gray)', marginBottom: '0.2rem', marginLeft: '0.5rem' }}>
                        {msg.sender_name}
                      </div>
                    )}
                    <div style={{
                      background: isMe
                        ? 'linear-gradient(135deg, var(--mcgg-purple), var(--mcgg-purple-dark))'
                        : 'var(--mcgg-dark-4)',
                      border: isMe ? 'none' : '1px solid rgba(255,255,255,0.08)',
                      borderRadius: isMe ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                      padding: '0.6rem 0.9rem',
                      fontSize: '0.88rem',
                      color: 'var(--mcgg-white)',
                      lineHeight: 1.5,
                      wordBreak: 'break-word',
                      boxShadow: isMe ? '0 4px 12px rgba(124,93,250,0.3)' : 'none',
                    }}>
                      {msg.pesan}
                    </div>
                    <div style={{
                      fontSize: '0.65rem', color: 'var(--mcgg-gray)',
                      marginTop: '0.2rem',
                      textAlign: isMe ? 'right' : 'left',
                      marginLeft: isMe ? 0 : '0.5rem',
                      marginRight: isMe ? '0.25rem' : 0,
                    }}>
                      {formatTime(msg.created_at)}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input area */}
        {!error && (
          <form
            onSubmit={handleSend}
            className="sticky bottom-0 bg-base-100/90 backdrop-blur border-t border-base-200 p-4 flex gap-2 items-center"
          >
            <input
              type="text"
              value={inputMsg}
              onChange={e => setInputMsg(e.target.value)}
              placeholder="Tulis pesan ke penjoki..."
              maxLength={1000}
              className="input input-bordered w-full rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all flex-1"
            />
            <button
              type="submit"
              disabled={sending || !inputMsg.trim()}
              className="btn btn-primary btn-circle flex-shrink-0 shadow-lg hover:shadow-primary/30 transition-all"
            >
              {sending ? '⌛' : '🚀'}
            </button>
          </form>
        )}
      </div>
    </>
  );
}
