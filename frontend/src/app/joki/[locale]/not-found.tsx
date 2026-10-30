import Link from 'next/link';

/**
 * Halaman 404 khusus area joki. Tanpa ini, URL joki yang salah jatuh ke
 * not-found global BangBeliDM (atau halaman kosong) sehingga user bingung.
 */
export default function JokiNotFound() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem 1rem',
        textAlign: 'center',
      }}
    >
      <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🎮</div>
      <h1
        className="joki-section-title"
        style={{ fontSize: '2rem', marginBottom: '0.75rem' }}
      >
        Halaman <span style={{ color: 'var(--mcgg-orange)' }}>Tidak Ditemukan</span>
      </h1>
      <p style={{ color: 'var(--mcgg-gray-light)', fontSize: '0.9rem', marginBottom: '2rem', maxWidth: '420px' }}>
        Halaman yang kamu cari tidak ada atau sudah dipindahkan.
        Yuk kembali ke beranda McGogoy dan pilih paket joki favoritmu.
      </p>
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link href="/joki/id-id" className="btn-mcgg btn-mcgg-primary">
          ⚡ Ke Beranda Joki
        </Link>
        <Link href="/joki/id-id/cek-order" className="btn-mcgg btn-mcgg-outline">
          🔍 Cek Pesanan
        </Link>
      </div>
    </div>
  );
}
