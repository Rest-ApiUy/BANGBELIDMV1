"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getEcho } from "@/lib/echo";
import Image from "next/image";
import { useSession } from "next-auth/react";

export default function InvoicePage() {
  const params = useParams();
  const order_id = params.order_id as string;
  const [statusPembayaran, setStatusPembayaran] = useState("Unpaid");
  const [statusPembelian, setStatusPembelian] = useState("Pending");
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";
    fetch(`${apiUrl}/transactions/cek/${order_id}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setOrder(data.data);
          setStatusPembayaran(data.data.status_pembayaran);
          setStatusPembelian(data.data.status_pembelian);
          if (data.data.batas_pembayaran && data.data.status_pembayaran === 'Unpaid') {
            const expireDate = new Date(data.data.batas_pembayaran.replace(' ', 'T') + 'Z').getTime();
            const now = new Date().getTime();
            const diff = Math.max(0, Math.floor((expireDate - now) / 1000));
            setTimeLeft(diff);
          }
        }
      })
      .catch(e => console.error("Failed to fetch order", e))
      .finally(() => setLoading(false));
      
    const echo = getEcho();
    if (echo) {
      echo.channel(`orders.${order_id}`)
        .listen('OrderUpdated', (e: any) => {
          console.log("Real-time Update Received:", e);
          if (e.status_pembayaran) setStatusPembayaran(e.status_pembayaran);
          if (e.status_pembelian) setStatusPembelian(e.status_pembelian);
        });
    }

    return () => {
      if (echo) echo.leaveChannel(`orders.${order_id}`);
    };
  }, [order_id]);

  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0 || statusPembayaran !== 'Unpaid') return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev === null || prev <= 1) {
          clearInterval(timer);
          setStatusPembayaran('Expired');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, statusPembayaran]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (loading) return <div className="min-h-screen pt-24 text-center">Loading Invoice...</div>;
  if (!order) return <div className="min-h-screen pt-24 text-center text-red-500">Invoice tidak ditemukan.</div>;

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Transaction Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-dark-card rounded-2xl border border-gray-800 shadow-xl overflow-hidden">
            <div className="bg-dark-card p-5 border-b border-gray-800 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">Rincian Pesanan</h2>
              <span className="text-sm font-mono text-primary bg-primary/10 px-3 py-1 rounded-lg">INV: {order_id}</span>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-dark-card p-4 rounded-xl border border-gray-800">
                  <span className="block text-gray-500 text-xs uppercase font-bold tracking-wider mb-1">Item Layanan</span>
                  <span className="block text-white font-semibold text-lg">{order.produk}</span>
                  <span className="block text-primary text-sm mt-1">{order.games}</span>
                </div>
                
                <div className="bg-dark-card p-4 rounded-xl border border-gray-800">
                  <span className="block text-gray-500 text-xs uppercase font-bold tracking-wider mb-1">Data Tujuan (ID)</span>
                  <span className="block text-white font-semibold text-lg">{order.uid} {order.server ? `(${order.server})` : ''}</span>
                  {order.nama_target && order.nama_target.trim() !== '' && (
                    <span className="block text-primary text-sm mt-1 font-medium">{order.nama_target}</span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-2">
                <div className="bg-dark-card p-4 rounded-xl border border-gray-800">
                  <span className="block text-gray-500 text-xs uppercase font-bold tracking-wider mb-2">Status Pembayaran</span>
                  <span className={`inline-block font-bold px-4 py-1.5 rounded-lg text-sm ${
                    statusPembayaran === 'Paid' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 
                    statusPembayaran === 'Canceled' || statusPembayaran === 'Expired' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                    'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                  }`}>
                    {statusPembayaran === 'Paid' ? 'Sudah Dibayar' : statusPembayaran === 'Unpaid' ? 'Belum Dibayar' : statusPembayaran}
                  </span>
                </div>
                
                <div className="bg-dark-card p-4 rounded-xl border border-gray-800">
                  <span className="block text-gray-500 text-xs uppercase font-bold tracking-wider mb-2">Status Pesanan</span>
                  <span className={`inline-block font-bold px-4 py-1.5 rounded-lg text-sm ${
                    statusPembelian === 'Sukses' || statusPembelian === 'Success' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 
                    statusPembelian === 'Gagal' || statusPembelian === 'Failed' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                    'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                  }`}>
                    {statusPembelian}
                  </span>
                </div>
              </div>
              
              {/* Voucher Code / SN Section (Show only when Success and Note/SN exists) */}
              {(statusPembelian === 'Sukses' || statusPembelian === 'Success') && order.note && (
                <div className="bg-primary/10 border border-primary/30 p-4 rounded-xl mt-2 animate-fade-in relative overflow-hidden">
                  <div className="absolute -right-6 -top-6 w-20 h-20 bg-primary/20 rounded-full blur-xl"></div>
                  <span className="block text-primary text-xs uppercase font-bold tracking-wider mb-2">SN / KODE VOUCHER</span>
                  <div className="bg-dark-bg p-3 rounded-lg border border-primary/20 flex items-center justify-between group">
                    <span className="block text-white font-mono text-lg font-bold select-all break-all">{order.note}</span>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(order.note);
                        alert("Disalin: " + order.note);
                      }}
                      className="text-primary hover:text-white p-2 bg-primary/10 rounded-md transition-colors"
                      title="Salin ke clipboard"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
                    </button>
                  </div>
                  <span className="block text-gray-400 text-[10px] mt-2 italic">Jika Anda membeli produk Voucher, gunakan kode di atas untuk redeem. Jika berupa topup langsung, ini adalah nomor referensi sukses.</span>
                </div>
              )}
              
              <div className="bg-dark-card p-4 rounded-xl border border-gray-800 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Harga Item</span>
                  <span className="text-white font-medium">Rp {parseFloat(order.harga_jual).toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Biaya Layanan</span>
                  <span className="text-white font-medium">Rp {parseFloat(order.fee).toLocaleString('id-ID')}</span>
                </div>
                {parseFloat(order.promo) > 0 && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Diskon Promo</span>
                    <span className="text-green-400 font-medium">- Rp {parseFloat(order.promo).toLocaleString('id-ID')}</span>
                  </div>
                )}
                {/* Kode Unik Calculation */}
                {(() => {
                  const hargaJual = parseFloat(order.harga_jual) || 0;
                  const fee = parseFloat(order.fee) || 0;
                  const promo = parseFloat(order.promo) || 0;
                  const totalPembayaran = parseFloat(order.total_pembayaran) || 0;
                  const kodeUnik = totalPembayaran - hargaJual - fee + promo;
                  
                  if (kodeUnik > 0) {
                    return (
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400">Kode Unik</span>
                        <span className="text-yellow-400 font-medium">Rp {kodeUnik.toLocaleString('id-ID')}</span>
                      </div>
                    );
                  }
                  return null;
                })()}
                <div className="border-t border-gray-700 pt-3 flex justify-between items-center">
                  <span className="text-gray-300 font-bold">Total Pembayaran</span>
                  <span className="text-primary font-black text-xl">Rp {parseFloat(order.total_pembayaran).toLocaleString('id-ID')}</span>
                </div>
                {order.uid === 'BTOKEN-TOPUP' && (
                  <p className="text-gray-400 text-sm mt-4 italic bg-dark-card p-3 rounded-lg border border-gray-700">
                    *Total Pembayaran inilah yang akan masuk menjadi Saldo DM-Credits (DMC) Anda (Rp {parseFloat(order.total_pembayaran).toLocaleString('id-ID')}).
                  </p>
                )}
              </div>

            </div>
          </div>
        </div>

        {/* Right Column: Payment Instructions */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-dark-card rounded-2xl border border-gray-800 shadow-xl overflow-hidden">
            <div className="bg-dark-card p-5 border-b border-gray-800">
              <h2 className="text-xl font-bold text-white text-center">Pembayaran</h2>
            </div>
            
            <div className="p-6 flex flex-col items-center">
              <div className="w-full bg-dark-card p-3 rounded-lg border border-gray-800 text-center mb-6">
                <span className="block text-gray-400 text-sm mb-1">Metode Dipilih</span>
                <span className="block text-white font-bold text-lg">{order.metode_pembayaran}</span>
              </div>

              {statusPembayaran === 'Unpaid' && timeLeft !== null && timeLeft > 0 && (
                <div className="w-full bg-red-500/10 border border-red-500/30 rounded-lg p-3 mb-5 text-center shadow-[0_0_10px_rgba(239,68,68,0.15)] flex flex-col items-center justify-center">
                  <p className="text-red-400 text-xs font-bold uppercase tracking-wide mb-1">Sisa Waktu Pembayaran</p>
                  <p className="text-2xl font-bold text-white font-mono tracking-wider">{formatTime(timeLeft)}</p>
                </div>
              )}

              {statusPembayaran === 'Paid' ? (
                <div className="text-center space-y-4">
                  <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto border-2 border-green-500/30">
                    <svg className="w-10 h-10 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                  </div>
                  <h3 className="text-green-400 font-bold text-xl">Pembayaran Berhasil!</h3>
                  <p className="text-gray-400 text-sm">Terima kasih, pesanan Anda sedang atau sudah diproses oleh sistem.</p>
                </div>
              ) : statusPembayaran === 'Canceled' || statusPembayaran === 'Expired' ? (
                <div className="text-center space-y-4">
                  <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto border-2 border-red-500/30">
                    <svg className="w-10 h-10 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                  </div>
                  <h3 className="text-red-400 font-bold text-xl">Dibatalkan / Kadaluarsa</h3>
                  <p className="text-gray-400 text-sm">Waktu pembayaran telah habis atau dibatalkan.</p>
                </div>
              ) : (
                <div className="w-full">
                  {order.metode_pembayaran === 'QRIS_STATIC' ? (
                    <div className="bg-white p-4 rounded-xl flex flex-col items-center shadow-inner">
                      <p className="text-black font-bold text-sm mb-3 text-center">Scan QR Code Berikut</p>
                      <img 
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(order.kode_pembayaran)}`} 
                        alt="QRIS Code" 
                        className="w-48 h-48 border-4 border-primary rounded-xl"
                      />
                      <p className="text-black font-bold text-center mt-3 text-sm">Total: <span className="text-red-600">Rp {parseFloat(order.total_pembayaran).toLocaleString('id-ID')}</span></p>
                      <button 
                        onClick={async () => {
                          const imgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(order.kode_pembayaran)}`;
                          try {
                            const response = await fetch(imgUrl);
                            const blob = await response.blob();
                            const url = window.URL.createObjectURL(blob);
                            const link = document.createElement('a');
                            link.href = url;
                            link.download = `QRIS-${order_id}.png`;
                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);
                            window.URL.revokeObjectURL(url);
                          } catch (e) {
                            window.open(imgUrl, '_blank');
                          }
                        }}
                        className="mt-4 w-full bg-blue-600 text-white font-bold text-sm px-4 py-2.5 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                        Unduh QRIS
                      </button>
                    </div>
                  ) : (
                    <div className="bg-dark-card p-4 rounded-xl border border-gray-800 text-center">
                      <p className="text-gray-400 text-sm mb-2">Selesaikan pembayaran di halaman Tripay</p>
                      <a href={order.checkout_url} target="_blank" rel="noreferrer" className="btn w-full bg-gradient-to-r from-primary to-blue-600 text-black border-none hover:scale-[1.02] font-bold">
                        Bayar Sekarang
                      </a>
                    </div>
                  )}

                  <div className="mt-6 text-center text-xs text-gray-500">
                    <p className="animate-pulse flex items-center justify-center gap-2">
                      <span className="w-2 h-2 bg-primary rounded-full block"></span>
                      Menunggu update pembayaran...
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          <button onClick={() => window.location.href = '/'} className="btn w-full bg-dark-card border border-gray-700 text-white hover:bg-dark-card transition-colors">
            Kembali ke Beranda
          </button>
        </div>

      </div>

      {/* Auto Review Form on Success */}
      {(statusPembelian === 'Sukses' || statusPembelian === 'Success') && (
        <div className="max-w-5xl mx-auto mt-8">
          <QuickReviewForm order_id={order_id} />
        </div>
      )}
    </div>
  );
}

function QuickReviewForm({ order_id }: { order_id: string }) {
  const { data: session } = useSession();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [hasReviewed, setHasReviewed] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && localStorage.getItem(`reviewed_${order_id}`)) {
      setHasReviewed(true);
    }
  }, [order_id]);

  const templates = [
    "Proses sangat cepat! ⚡",
    "Aman dan terpercaya 🛡️",
    "Mantap jiwa! 👍",
    "Harga paling murah 💸",
    "Recomended banget! 🔥"
  ];

  if (hasReviewed) return null;

  const maskName = (name: string) => {
    if (!name) return "Anonymous";
    if (name.length <= 3) return name[0] + "***";
    const start = name.substring(0, 2);
    const end = name.substring(name.length - 1);
    return `${start}***${end}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      alert("Silakan berikan rating (bintang) terlebih dahulu.");
      return;
    }
    
    setIsSubmitting(true);
    
    const submitName = session?.user?.name ? maskName(session.user.name) : "Anonymous";
    const submitEmail = session?.user?.email || null;
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";
    
    try {
      const res = await fetch(`${apiUrl}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: submitName, email: submitEmail, rating, comment })
      });
      const data = await res.json();
      
      if (data.status === 'success') {
        setIsSuccess(true);
        if (typeof window !== 'undefined') {
          localStorage.setItem(`reviewed_${order_id}`, 'true');
        }
      } else {
        alert("Gagal mengirim ulasan.");
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="bg-green-500/10 border border-green-500/30 p-6 rounded-2xl text-center animate-fade-in shadow-xl">
        <h3 className="text-green-400 font-bold text-xl mb-2">Terima Kasih! 🎉</h3>
        <p className="text-gray-300">Ulasan Anda sangat berarti bagi kami.</p>
      </div>
    );
  }

  return (
    <div className="bg-dark-card border border-gray-800 p-6 md:p-8 rounded-2xl shadow-xl relative overflow-hidden animate-fade-in-up">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-yellow-400 to-orange-500"></div>
      <h3 className="text-2xl font-bold text-white mb-2">Bagaimana Pengalaman Anda?</h3>
      <p className="text-sm text-gray-400 mb-6">Bantu kami menjadi lebih baik dengan memberikan ulasan.</p>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm text-gray-400 mb-3 text-center">Beri Rating (Wajib)</label>
          <div className="flex justify-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className="focus:outline-none hover:scale-110 transition-transform"
              >
                <svg 
                  className={`w-10 h-10 ${star <= rating ? 'text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.8)]' : 'text-gray-600'}`} 
                  fill="currentColor" 
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-2">Pilih Template Ulasan Cepat</label>
          <div className="flex flex-wrap gap-2 mb-3">
            {templates.map((tpl, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setComment(tpl)}
                className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${comment === tpl ? 'bg-primary/20 text-primary border-primary/50' : 'bg-dark-bg text-gray-300 border-gray-700 hover:border-gray-500'}`}
              >
                {tpl}
              </button>
            ))}
          </div>
          <textarea 
            value={comment} 
            onChange={(e) => setComment(e.target.value)} 
            rows={3}
            className="w-full bg-dark-bg border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-primary focus:outline-none transition-colors"
            placeholder="Atau ketik ulasan Anda sendiri di sini..."
          ></textarea>
        </div>

        <button 
          type="submit" 
          disabled={rating === 0 || isSubmitting}
          className="w-full bg-primary text-black font-bold px-6 py-3 rounded-xl hover:scale-[1.02] transition-transform disabled:opacity-50 shadow-[0_0_15px_rgba(252,213,53,0.3)] disabled:shadow-none"
        >
          {isSubmitting ? 'Mengirim...' : 'Kirim Ulasan'}
        </button>
      </form>
    </div>
  );
}