'use client';
import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import JokiNavbar from '../../components/JokiNavbar';
import JokiFooter from '../../components/JokiFooter';
import { getInvoiceTerminalMessage, isAllowedTripayUrl, shouldPollInvoice } from '@/lib/jokiInvoiceHelpers';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

interface JokiOrderStatus {
  order_id: string;
  produk: string;
  games: string;
  total_pembayaran: number;
  status_pembayaran: string;
  status_pembelian: string;
  worker: string | null;
  started_at: string | null;
  completed_at: string | null;
  screenshot_bukti: string | null;
  catatan_worker: string | null;
  created_at: string;
  batas_pembayaran: string | null;
  kode_pembayaran: string | null;
  cara_bayar: string | null;
  metode_pembayaran: string | null;
  checkout_url: string | null;
}

function formatRupiah(n: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);
}

function formatDate(d: string) {
  return new Date(d).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
}

function CountdownTimer({ deadline }: { deadline: string }) {
  const [timeLeft, setTimeLeft] = useState('');
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    const tick = () => {
      const diff = new Date(deadline).getTime() - Date.now();
      if (diff <= 0) { setExpired(true); setTimeLeft('00:00'); return; }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [deadline]);

  return (
    <div style={{
      background: expired ? 'rgba(239,68,68,0.1)' : 'rgba(255,107,0,0.1)',
      border: `1px solid ${expired ? 'rgba(239,68,68,0.3)' : 'rgba(255,107,0,0.3)'}`,
      borderRadius: '12px',
      padding: '1rem 1.5rem',
      marginBottom: '1.5rem',
      textAlign: 'center',
    }}>
      <div style={{ fontSize: '0.8rem', color: 'var(--mcgg-gray-light)', marginBottom: '0.3rem' }}>
        {expired ? '⏰ Waktu Pembayaran Habis' : '⏰ Batas Waktu Pembayaran'}
      </div>
      <div style={{ fontFamily: 'var(--font-gaming)', fontSize: '2rem', color: expired ? '#EF4444' : 'var(--mcgg-orange)', fontWeight: 700 }}>
        {timeLeft}
      </div>
      {expired && <div style={{ fontSize: '0.75rem', color: '#FCA5A5', marginTop: '0.3rem' }}>Pesanan mungkin telah dibatalkan otomatis</div>}
    </div>
  );
}

function PaymentInstructions({ caraBayar, kodePembayaran, metodePembayaran }: { caraBayar: string | null; kodePembayaran: string | null; metodePembayaran: string | null }) {
  if (!caraBayar && !kodePembayaran) return null;

  let instructions: Array<{ title: string; steps: string[] }> = [];
  try {
    if (caraBayar) instructions = JSON.parse(caraBayar);
  } catch {}

  return (
    <div style={{
      background: 'var(--mcgg-dark-3)',
      border: '1px solid rgba(255,107,0,0.15)',
      borderRadius: '16px',
      padding: '1.5rem',
      marginBottom: '1.5rem',
    }}>
      <h3 style={{ fontFamily: 'var(--font-gaming)', marginBottom: '1rem', fontSize: '1.1rem', color: 'var(--mcgg-orange-light)' }}>
        💳 Instruksi Pembayaran
      </h3>

      {kodePembayaran && metodePembayaran === 'QRIS_STATIC' && (
        <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
          <img
            src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(kodePembayaran)}`}
            alt="QR Code Pembayaran"
            style={{ borderRadius: '8px', border: '4px solid white' }}
          />
          <p style={{ fontSize: '0.75rem', color: 'var(--mcgg-gray)', marginTop: '0.5rem' }}>Scan QR Code di atas</p>
        </div>
      )}

      {kodePembayaran && metodePembayaran !== 'QRIS_STATIC' && (
        <div style={{
          background: 'rgba(255,107,0,0.08)',
          border: '1px solid rgba(255,107,0,0.2)',
          borderRadius: '8px',
          padding: '0.75rem 1rem',
          marginBottom: '1rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--mcgg-gray-light)' }}>Kode Pembayaran:</span>
          <code style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--mcgg-orange)', letterSpacing: '2px' }}>{kodePembayaran}</code>
        </div>
      )}

      {instructions.map((inst, i) => (
        <div key={i}>
          <p style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.5rem' }}>{inst.title}</p>
          <ol style={{ paddingLeft: '1.5rem', color: 'var(--mcgg-gray-light)', fontSize: '0.85rem' }}>
            {inst.steps.map((step, j) => <li key={j} style={{ marginBottom: '0.25rem' }}>{step}</li>)}
          </ol>
        </div>
      ))}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; className: string }> = {
    'Pending':  { label: '⏳ Menunggu', className: 'status-pending' },
    'Proses':   { label: '🎮 Sedang Dikerjakan', className: 'status-proses' },
    'Sukses':   { label: '✅ Selesai', className: 'status-sukses' },
    'Gagal':    { label: '❌ Gagal', className: 'status-gagal' },
    'Paid':     { label: '✅ Lunas', className: 'status-paid' },
    'Unpaid':   { label: '⏳ Belum Bayar', className: 'status-unpaid' },
    'Canceled': { label: '❌ Dibatalkan', className: 'status-gagal' },
  };
  const s = map[status] || { label: status, className: 'status-pending' };
  return <span className={`status-badge ${s.className}`}>{s.label}</span>;
}

export default function InvoiceJokiPage() {
  const params = useParams();
  const invoice = params.invoice as string;
  const locale = (params?.locale as string) || 'id-id';

  const [order, setOrder] = useState<JokiOrderStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrder = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/joki/order/${invoice}`);
      const data = await res.json();
      if (data.status === 'success') {
        setOrder(data.data);
      } else {
        setError('Pesanan tidak ditemukan.');
      }
    } catch {
      setError('Gagal memuat status pesanan.');
    } finally {
      setLoading(false);
    }
  }, [invoice]);

  useEffect(() => {
    void fetchOrder();
  }, [fetchOrder]);

  useEffect(() => {
    if (!order || !shouldPollInvoice(order.status_pembayaran, order.status_pembelian)) return;
    const interval = window.setInterval(() => void fetchOrder(), 30000);
    return () => window.clearInterval(interval);
  }, [fetchOrder, order?.status_pembayaran, order?.status_pembelian]);

  const checkoutUrl = isAllowedTripayUrl(order?.checkout_url) ? order?.checkout_url : null;
  const terminalMessage = getInvoiceTerminalMessage(order?.status_pembelian, order?.status_pembayaran);

  // Hanya sekali (dijaga sessionStorage), setelah URL checkout divalidasi.
  useEffect(() => {
    if (
      order?.status_pembayaran === 'Unpaid' &&
      checkoutUrl &&
      !['QRIS_STATIC', 'BTOKEN'].includes(order?.metode_pembayaran || '') &&
      !sessionStorage.getItem(`redirected_${invoice}`)
    ) {
      sessionStorage.setItem(`redirected_${invoice}`, '1');
      window.location.assign(checkoutUrl);
    }
  }, [checkoutUrl, invoice, order?.metode_pembayaran, order?.status_pembayaran]);

  const progressSteps = [
    { key: 'bayar', label: 'Pembayaran', done: order?.status_pembayaran === 'Paid' },
    { key: 'konfirmasi', label: 'Dikonfirmasi', done: ['Proses', 'Sukses'].includes(order?.status_pembelian || '') },
    { key: 'proses', label: 'Sedang Joki', done: order?.status_pembelian === 'Proses' || order?.status_pembelian === 'Sukses' },
    { key: 'selesai', label: 'Selesai!', done: order?.status_pembelian === 'Sukses' },
  ];

  const isTerminalStatus = !!terminalMessage;

  return (
    <>
      <JokiNavbar />

      <div style={{ paddingTop: '80px', minHeight: '100vh', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '100px 1rem 3rem' }}>
        <div style={{ width: '100%', maxWidth: '640px' }}>

          {loading && (
            <div style={{ textAlign: 'center', color: 'var(--mcgg-gray-light)', padding: '4rem' }}>
              Memuat status pesanan...
            </div>
          )}

          {error && (
            <div style={{
              background: 'rgba(239,68,68,0.1)',
              border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: '12px',
              padding: '2rem',
              textAlign: 'center',
              color: '#FCA5A5'
            }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>😕</div>
              <h2 style={{ fontFamily: 'var(--font-gaming)', marginBottom: '0.5rem' }}>Pesanan Tidak Ditemukan</h2>
              <p style={{ fontSize: '0.9rem', marginBottom: '1.5rem' }}>{error}</p>
              <Link href={`/joki/${locale}`} className="btn-mcgg btn-mcgg-primary">← Kembali ke Beranda</Link>
            </div>
          )}

          {order && (
            <>
              <h1 className="joki-section-title" style={{ textAlign: 'left', fontSize: '1.8rem', marginBottom: '0.5rem' }}>
                Status <span style={{ color: 'var(--mcgg-orange)' }}>Pesanan Joki</span>
              </h1>
              <p style={{ color: 'var(--mcgg-gray-light)', fontSize: '0.85rem', marginBottom: '2rem' }}>
                Invoice: <code style={{ color: 'var(--mcgg-orange-light)', fontSize: '0.9rem' }}>{order.order_id}</code>
              </p>

              {/* Countdown Timer - hanya saat Unpaid */}
              {order.status_pembayaran === 'Unpaid' && order.batas_pembayaran && (
                <CountdownTimer deadline={order.batas_pembayaran} />
              )}

              {/* Instruksi Pembayaran - hanya saat Unpaid */}
              {order.status_pembayaran === 'Unpaid' && (
                <PaymentInstructions
                  caraBayar={order.cara_bayar}
                  kodePembayaran={order.kode_pembayaran}
                  metodePembayaran={order.metode_pembayaran}
                />
              )}

              {terminalMessage ? (
                <div
                  role="status"
                  style={{
                    marginBottom: '1.5rem',
                    padding: '1.25rem',
                    borderRadius: '16px',
                    border: '1px solid rgba(248,113,113,0.35)',
                    background: 'rgba(239,68,68,0.1)',
                    color: '#fecaca',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: '1.5rem', marginBottom: '0.35rem' }}>⚠️</div>
                  <strong style={{ fontFamily: 'var(--font-gaming)', fontSize: '1.2rem' }}>{terminalMessage}</strong>
                  <p style={{ fontSize: '0.85rem', marginTop: '0.4rem' }}>
                    Hubungi admin untuk informasi tindak lanjut atau refund bila diperlukan.
                  </p>
                </div>
              ) : (
                <div className="bg-base-100 rounded-2xl shadow-lg border border-base-200 p-6 md:p-8" style={{ marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative' }}>
                    <div style={{ position: 'absolute', top: '20px', left: '10%', right: '10%', height: '2px', background: 'rgba(255,255,255,0.1)' }} />
                    <div style={{
                      position: 'absolute', top: '20px', left: '10%', height: '2px', background: 'var(--mcgg-orange)',
                      width: `${(progressSteps.filter(s => s.done).length / progressSteps.length) * 80}%`, transition: 'width 0.5s ease',
                    }} />

                    {progressSteps.map((step, i) => (
                      <div key={step.key} style={{ textAlign: 'center', flex: 1, position: 'relative', zIndex: 1 }}>
                        <div style={{
                          width: '40px', height: '40px', borderRadius: '50%', background: step.done ? 'var(--mcgg-orange)' : 'var(--mcgg-dark-4)',
                          border: step.done ? 'none' : '2px solid rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center',
                          justifyContent: 'center', margin: '0 auto 0.5rem', fontSize: '1rem', transition: 'all 0.3s',
                          boxShadow: step.done ? '0 0 15px rgba(255,107,0,0.4)' : 'none',
                        }}>
                          {step.done ? '✓' : i + 1}
                        </div>
                        <div style={{ fontSize: '0.7rem', color: step.done ? 'var(--mcgg-orange-light)' : 'var(--mcgg-gray)' }}>
                          {step.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {!isTerminalStatus && (
                <div className="bg-base-100 rounded-2xl shadow-lg border border-base-200 p-6 md:p-8" style={{ marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative' }}>
                    <div style={{ position: 'absolute', top: '20px', left: '10%', right: '10%', height: '2px', background: 'rgba(255,255,255,0.1)' }} />
                    <div style={{
                      position: 'absolute', top: '20px', left: '10%', height: '2px', background: 'var(--mcgg-orange)',
                      width: `${(progressSteps.filter(s => s.done).length / progressSteps.length) * 80}%`, transition: 'width 0.5s ease',
                    }} />

                    {progressSteps.map((step, i) => (
                      <div key={step.key} style={{ textAlign: 'center', flex: 1, position: 'relative', zIndex: 1 }}>
                        <div style={{
                          width: '40px', height: '40px', borderRadius: '50%', background: step.done ? 'var(--mcgg-orange)' : 'var(--mcgg-dark-4)',
                          border: step.done ? 'none' : '2px solid rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center',
                          justifyContent: 'center', margin: '0 auto 0.5rem', fontSize: '1rem', transition: 'all 0.3s',
                          boxShadow: step.done ? '0 0 15px rgba(255,107,0,0.4)' : 'none',
                        }}>
                          {step.done ? '✓' : i + 1}
                        </div>
                        <div style={{ fontSize: '0.7rem', color: step.done ? 'var(--mcgg-orange-light)' : 'var(--mcgg-gray)' }}>
                          {step.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Detail Pesanan — M1 #1: card */}
              <div className="bg-base-100 rounded-2xl shadow-lg border border-base-200 p-6 md:p-8" style={{ marginBottom: '1.5rem' }}>
                <h3 style={{ fontFamily: 'var(--font-gaming)', marginBottom: '1rem', fontSize: '1.1rem' }}>
                  Detail Pesanan
                </h3>

                {[
                  { label: 'Paket', value: order.produk },
                  { label: 'Game', value: order.games },
                  { label: 'Total', value: formatRupiah(order.total_pembayaran) },
                  { label: 'Status Bayar', value: <StatusBadge status={order.status_pembayaran} /> },
                  { label: 'Status Pengerjaan', value: <StatusBadge status={order.status_pembelian} /> },
                  { label: 'Worker', value: order.worker || '—' },
                  { label: 'Mulai Dikerjakan', value: order.started_at ? formatDate(order.started_at) : '—' },
                  { label: 'Selesai', value: order.completed_at ? formatDate(order.completed_at) : '—' },
                  { label: 'Tanggal Order', value: formatDate(order.created_at) },
                ].map(row => (
                  <div key={row.label} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.5rem 0',
                    borderBottom: '1px solid rgba(255,255,255,0.05)',
                    fontSize: '0.85rem',
                  }}>
                    <span style={{ color: 'var(--mcgg-gray-light)' }}>{row.label}</span>
                    <span style={{ fontWeight: 500 }}>{row.value}</span>
                  </div>
                ))}

                {order.catatan_worker && (
                  <div style={{
                    marginTop: '1rem',
                    padding: '0.75rem',
                    background: 'rgba(255,215,0,0.06)',
                    border: '1px solid rgba(255,215,0,0.2)',
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                  }}>
                    <span style={{ color: 'var(--mcgg-gold)', fontWeight: 600 }}>📝 Catatan Worker:</span>
                    <p style={{ marginTop: '0.3rem', color: 'var(--mcgg-gray-light)' }}>{order.catatan_worker}</p>
                  </div>
                )}
              </div>

              {/* Bukti Screenshot */}
              {order.screenshot_bukti && (
                <div style={{
                  background: 'var(--mcgg-dark-3)',
                  border: '1px solid rgba(34,197,94,0.2)',
                  borderRadius: '16px',
                  padding: '1.5rem',
                  marginBottom: '1.5rem',
                  textAlign: 'center',
                }}>
                  <h3 style={{ fontFamily: 'var(--font-gaming)', marginBottom: '1rem', fontSize: '1.1rem', color: '#86EFAC' }}>
                    ✅ Bukti Selesai
                  </h3>
                  <img
                    src={order.screenshot_bukti}
                    alt="Screenshot bukti joki selesai"
                    style={{ maxWidth: '100%', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)' }}
                  />
                </div>
              )}

              {/* Refresh & Actions */}
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                {order.status_pembayaran === 'Unpaid' && checkoutUrl && (
                  <a
                    href={checkoutUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-mcgg btn-mcgg-primary bg-gradient-to-r from-primary to-primary/70 rounded-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-200"
                    style={{ flex: 1, justifyContent: 'center', textDecoration: 'none', display: 'flex', alignItems: 'center' }}
                  >
                    💳 Bayar Sekarang
                  </a>
                )}
                <button
                  onClick={fetchOrder}
                  className="btn-mcgg btn-mcgg-outline"
                  style={{ flex: 1 }}
                >
                  🔄 Refresh Status
                </button>

                {/* Chat dengan penjoki — tersedia untuk order yang sudah dibayar */}
                {order.status_pembayaran === 'Paid' && (
                  <Link
                    href={`/joki/${locale}/chat/${order.order_id}`}
                    className="btn-mcgg btn-mcgg-primary bg-gradient-to-r from-primary to-primary/70 rounded-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-200"
                    style={{ flex: 1, justifyContent: 'center', display: 'flex', alignItems: 'center' }}
                  >
                    💬 Chat Penjoki
                  </Link>
                )}

                <Link href={`/joki/${locale}`} className="btn-mcgg btn-mcgg-primary" style={{ flex: 1, justifyContent: 'center' }}>
                  ← Kembali
                </Link>
              </div>

              {shouldPollInvoice(order.status_pembayaran, order.status_pembelian) && !terminalMessage && (
                <p style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--mcgg-gray)', marginTop: '1rem' }}>
                  Halaman ini otomatis refresh setiap 30 detik selama pembayaran atau pengerjaan masih berlangsung.
                </p>
              )}
            </>
          )}
        </div>
      </div>

      <JokiFooter />
    </>
  );
}
