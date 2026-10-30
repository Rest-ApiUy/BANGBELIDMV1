'use client';
import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import JokiNavbar from '../components/JokiNavbar';
import JokiFooter from '../components/JokiFooter';
import { isAllowedTripayUrl } from '@/lib/jokiInvoiceHelpers';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

interface JokiPackage {
  id: number;
  tipe: string;
  nama_paket: string;
  deskripsi: string;
  dari_rank: string;
  ke_rank: string;
  jumlah_bintang: number;
  harga: number;
  estimasi_hari: number;
}

interface PaymentMethod {
  id: number;
  kode: string;
  nama: string;
  tipe: string;
}

function formatRupiah(n: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);
}

function OrderFormInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const params = useParams();
  const locale = (params?.locale as string) || 'id-id';
  const packageId = searchParams.get('package');
  const { data: session } = useSession();

  const [pkg, setPkg] = useState<JokiPackage | null>(null);
  const [allPackages, setAllPackages] = useState<JokiPackage[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    joki_package_id: packageId || '',
    login_joki: 'Moonton',
    email_joki: '',
    password_joki: '',
    request_joki: '',
    customer_phone: '',
    customer_email: session?.user?.email || '',
    payment_method: '',
  });

  // Saat session tersedia, auto-fill email (dan fetch profil untuk WA)
  useEffect(() => {
    if (session?.user?.email) {
      setForm(f => ({ ...f, customer_email: f.customer_email || session.user!.email || '' }));
    }
    // Ambil profil untuk nomor WA
    if (session?.user?.accessToken) {
      const API_URL_CONST = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';
      fetch(`${API_URL_CONST}/joki/profil`, {
        headers: { 'Authorization': `Bearer ${session.user.accessToken}`, 'Accept': 'application/json' },
      })
        .then(r => r.json())
        .then(d => {
          if (d.status === 'success' && d.data?.user?.whatsapp) {
            setForm(f => ({ ...f, customer_phone: f.customer_phone || d.data.user.whatsapp }));
          }
        })
        .catch(() => {
          setError('Profil belum dapat dimuat. Nomor WhatsApp bisa diisi manual.');
        });
    }
  }, [session]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pkgRes, pmRes] = await Promise.all([
          fetch(`${API_URL}/joki/packages`),
          fetch(`${API_URL}/payment-methods`),
        ]);
        const pkgData = await pkgRes.json();
        const pmData = await pmRes.json();

        const allPkgs: JokiPackage[] = [];
        if (pkgData.status === 'success') {
          Object.values(pkgData.data as Record<string, JokiPackage[]>).forEach(list => allPkgs.push(...list));
        }
        setAllPackages(allPkgs);

        if (packageId) {
          const found = allPkgs.find(p => p.id === Number(packageId));
          if (found) setPkg(found);
        }

        if (pmData.status === 'success') setPaymentMethods(pmData.data);
      } catch {
        setError('Gagal memuat data. Periksa koneksi lalu coba lagi.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [packageId]);

  const selectedPkg = allPackages.find(p => p.id === Number(form.joki_package_id)) || pkg;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/joki/checkout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session?.user?.accessToken ? { 'Authorization': `Bearer ${session.user.accessToken}` } : {}),
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (data.status === 'success') {
        const invoice = data.data.order.order_id;
        const checkoutUrl = data.data.checkout_url;
        if (checkoutUrl && isAllowedTripayUrl(checkoutUrl)) {
          window.location.assign(checkoutUrl);
        } else {
          router.push(`/joki/${locale}/invoice/${invoice}`);
        }
      } else {
        setError(data.message || 'Terjadi kesalahan saat membuat pesanan.');
      }
    } catch {
      setError('Koneksi gagal. Coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: 'var(--mcgg-gray-light)' }}>Memuat form order...</p>
    </div>
  );

  return (
    <>
      <JokiNavbar />

      <div style={{ paddingTop: '80px', minHeight: '100vh', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '100px 1rem 3rem' }}>
        <div style={{ width: '100%', maxWidth: '640px' }}>
          <h1 className="joki-section-title" style={{ textAlign: 'left', marginBottom: '0.5rem', fontSize: '1.8rem' }}>
            Form <span style={{ color: 'var(--mcgg-orange)' }}>Order Joki</span>
          </h1>
          <p style={{ color: 'var(--mcgg-gray-light)', marginBottom: '2rem', fontSize: '0.9rem' }}>
            Isi data dengan benar. Data akun kamu terlindungi enkripsi AES-256 dan hanya bisa diakses oleh worker ter-assign.
          </p>

          {/* M1 #1: form dibungkus card bg-base-100 rounded-2xl shadow-lg border */}
          <form onSubmit={handleSubmit} className="joki-form-container bg-base-100 rounded-2xl shadow-lg border border-base-200 p-6 md:p-8">
            {/* Pilih Paket */}
            <div className="form-control w-full mb-6">
              <label className="label"><span className="label-text font-semibold text-base-content/80">Pilih Paket Joki *</span></label>
              <select
                className="select select-bordered w-full rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                value={form.joki_package_id}
                onChange={e => setForm(f => ({ ...f, joki_package_id: e.target.value }))}
                required
              >
                <option value="">— Pilih Paket —</option>
                {allPackages.map(p => (
                  <option key={p.id} value={p.id}>
                    [{p.tipe}] {p.nama_paket} — {formatRupiah(p.harga)}
                  </option>
                ))}
              </select>
            </div>

            {/* Info paket terpilih */}
            {selectedPkg && (
              <div style={{
                background: 'rgba(255,107,0,0.08)',
                border: '1px solid rgba(255,107,0,0.2)',
                borderRadius: '10px',
                padding: '1rem',
                marginBottom: '1.25rem',
              }}>
                <div style={{ fontFamily: 'var(--font-gaming)', fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                  {selectedPkg.nama_paket}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--mcgg-gray-light)', marginBottom: '0.3rem' }}>
                  ⏱ Estimasi {selectedPkg.estimasi_hari} hari &nbsp;|&nbsp;
                  {selectedPkg.jumlah_bintang ? `⭐ ${selectedPkg.jumlah_bintang} bintang` : ''}
                </div>
                <div style={{ fontFamily: 'var(--font-gaming)', fontSize: '1.4rem', color: 'var(--mcgg-orange)', fontWeight: 700 }}>
                  {formatRupiah(selectedPkg.harga)}
                </div>
              </div>
            )}

            {/* Data Akun */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6" style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '1.25rem', marginBottom: '1.25rem' }}>
              <p className="md:col-span-2" style={{ fontSize: '0.8rem', color: 'var(--mcgg-orange-light)', marginBottom: '0.2rem', fontWeight: 600 }}>
                🔒 DATA AKUN GAME (TERENKRIPSI)
              </p>

              <div className="form-control w-full">
                <label className="label"><span className="label-text font-semibold text-base-content/80">Metode Login *</span></label>
                <select
                  className="select select-bordered w-full rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                  value={form.login_joki}
                  onChange={e => setForm(f => ({ ...f, login_joki: e.target.value }))}
                  required
                >
                  <option value="Moonton">Moonton (Email)</option>
                  <option value="Google">Google</option>
                  <option value="Facebook">Facebook</option>
                  <option value="TikTok">TikTok</option>
                </select>
              </div>

              <div className="form-control w-full">
                <label className="label"><span className="label-text font-semibold text-base-content/80">Email / Username Akun *</span></label>
                <input
                  type="text"
                  className="input input-bordered w-full rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                  placeholder="email@contoh.com atau username"
                  value={form.email_joki}
                  onChange={e => setForm(f => ({ ...f, email_joki: e.target.value }))}
                  required
                />
              </div>

              <div className="form-control w-full">
                <label className="label"><span className="label-text font-semibold text-base-content/80">Password Akun *</span></label>
                <input
                  type="password"
                  className="input input-bordered w-full rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                  placeholder="Password akun game kamu"
                  value={form.password_joki}
                  onChange={e => setForm(f => ({ ...f, password_joki: e.target.value }))}
                  required
                />
                <p style={{ fontSize: '0.75rem', color: 'var(--mcgg-gray)', marginTop: '0.3rem' }}>
                  ⚠️ Disarankan ganti password setelah joki selesai.
                </p>
              </div>

              <div className="form-control w-full md:col-span-2">
                <label className="label"><span className="label-text font-semibold text-base-content/80">Request / Catatan Khusus</span></label>
                <textarea
                  className="textarea textarea-bordered w-full rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                  rows={3}
                  placeholder="Contoh: Tolong pakai hero Terizla, jangan FF dulu, dll."
                  value={form.request_joki}
                  onChange={e => setForm(f => ({ ...f, request_joki: e.target.value }))}
                  style={{ resize: 'vertical' }}
                />
              </div>
            </div>

            {/* Data Kontak */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6" style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '1.25rem', marginBottom: '1.25rem' }}>
              <p className="md:col-span-2" style={{ fontSize: '0.8rem', color: 'var(--mcgg-gray-light)', marginBottom: '0.2rem', fontWeight: 600 }}>
                📞 DATA KONTAK
              </p>
              <div className="form-control w-full">
                <label className="label"><span className="label-text font-semibold text-base-content/80">Nomor WhatsApp *</span></label>
                <input
                  type="tel"
                  className="input input-bordered w-full rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                  placeholder="08xxxxxxxxxx atau 628xxxxxxxxxx"
                  value={form.customer_phone}
                  onChange={e => setForm(f => ({ ...f, customer_phone: e.target.value }))}
                  required
                />
              </div>
              <div className="form-control w-full">
                <label className="label"><span className="label-text font-semibold text-base-content/80">Email (Opsional)</span></label>
                <input
                  type="email"
                  className="input input-bordered w-full rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                  placeholder="email@contoh.com"
                  value={form.customer_email}
                  onChange={e => setForm(f => ({ ...f, customer_email: e.target.value }))}
                />
              </div>
            </div>

            {/* Metode Pembayaran */}
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '1.25rem', marginBottom: '1.5rem' }}>
              <p style={{ fontSize: '0.8rem', color: 'var(--mcgg-gray-light)', marginBottom: '1rem', fontWeight: 600 }}>
                💳 METODE PEMBAYARAN
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.75rem' }}>
                {/* QRIS Static */}
                <label style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.75rem',
                  background: form.payment_method === 'QRIS_STATIC' ? 'rgba(255,107,0,0.15)' : 'var(--mcgg-dark-4)',
                  border: form.payment_method === 'QRIS_STATIC' ? '1px solid var(--mcgg-orange)' : '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  fontSize: '0.8rem',
                  textAlign: 'center',
                }}>
                  <input
                    type="radio"
                    name="payment_method"
                    value="QRIS_STATIC"
                    checked={form.payment_method === 'QRIS_STATIC'}
                    onChange={e => setForm(f => ({ ...f, payment_method: e.target.value }))}
                    style={{ display: 'none' }}
                  />
                  <span style={{ fontSize: '1.5rem' }}>🏦</span>
                  QRIS Static
                </label>

                {/* BTOKEN */}
                <label style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.75rem',
                  background: form.payment_method === 'BTOKEN' ? 'rgba(255,107,0,0.15)' : 'var(--mcgg-dark-4)',
                  border: form.payment_method === 'BTOKEN' ? '1px solid var(--mcgg-orange)' : '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  fontSize: '0.8rem',
                  textAlign: 'center',
                }}>
                  <input
                    type="radio"
                    name="payment_method"
                    value="BTOKEN"
                    checked={form.payment_method === 'BTOKEN'}
                    onChange={e => setForm(f => ({ ...f, payment_method: e.target.value }))}
                    style={{ display: 'none' }}
                  />
                  <span style={{ fontSize: '1.5rem' }}>🪙</span>
                  Saldo BTOKEN
                </label>

                {/* Metode dari API */}
                {paymentMethods.map(pm => (
                  <label key={pm.kode} style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.75rem',
                    background: form.payment_method === pm.kode ? 'rgba(255,107,0,0.15)' : 'var(--mcgg-dark-4)',
                    border: form.payment_method === pm.kode ? '1px solid var(--mcgg-orange)' : '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    fontSize: '0.8rem',
                    textAlign: 'center',
                  }}>
                    <input
                      type="radio"
                      name="payment_method"
                      value={pm.kode}
                      checked={form.payment_method === pm.kode}
                      onChange={e => setForm(f => ({ ...f, payment_method: e.target.value }))}
                      style={{ display: 'none' }}
                    />
                    <span style={{ fontSize: '1.5rem' }}>💳</span>
                    {pm.nama}
                  </label>
                ))}
              </div>
            </div>

            {error && (
              <div style={{
                background: 'rgba(239,68,68,0.1)',
                border: '1px solid rgba(239,68,68,0.3)',
                borderRadius: '8px',
                padding: '0.75rem 1rem',
                color: '#FCA5A5',
                fontSize: '0.85rem',
                marginBottom: '1rem',
              }}>
                ❌ {error}
              </div>
            )}

            <div style={{ fontSize: '0.75rem', color: 'var(--mcgg-gray-light)', marginBottom: '1.25rem', textAlign: 'center' }}>
              Dengan klik Order, kamu menyetujui{' '}
              <Link href={`/joki/${locale}/terms`} style={{ color: 'var(--mcgg-purple-light)' }}>
                Syarat & Ketentuan
              </Link>{' '}
              kami.
            </div>

            <button
              type="submit"
              disabled={submitting || !form.joki_package_id || !form.payment_method}
              className="btn btn-primary w-full rounded-xl hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/30 transition-all duration-300"
              style={{
                justifyContent: 'center',
                fontSize: '1rem',
                padding: '0.9rem',
                height: 'auto',
                opacity: submitting || !form.joki_package_id || !form.payment_method ? 0.6 : 1,
                cursor: submitting || !form.joki_package_id || !form.payment_method ? 'not-allowed' : 'pointer',
              }}
            >
              {submitting ? '⏳ Memproses...' : `🚀 Buat Pesanan ${selectedPkg ? `— ${formatRupiah(selectedPkg.harga)}` : ''}`}
            </button>

            <p style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--mcgg-gray)', marginTop: '1rem' }}>
              Dengan memesan, kamu menyetujui{' '}
              <Link href={`/joki/${locale}/terms`} style={{ color: 'var(--mcgg-purple-light)', textDecoration: 'underline' }}>
                syarat &amp; ketentuan
              </Link>{' '}
              layanan McGogoy.
            </p>
          </form>
        </div>
      </div>

      <JokiFooter />
    </>
  );
}

export default function OrderPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--mcgg-gray-light)' }}>Loading...</div>}>
      <OrderFormInner />
    </Suspense>
  );
}
