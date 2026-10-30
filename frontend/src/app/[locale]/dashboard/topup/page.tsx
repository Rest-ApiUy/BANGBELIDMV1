"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSession } from "next-auth/react";

export default function TopupBtokenPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [dynamicAmount, setDynamicAmount] = useState<number | "">("");
  
  const [customerPhone, setCustomerPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const checkoutEmail = session?.user?.email || contactEmail;
  const canSubmitCheckoutEmail = Boolean(session?.user?.email || contactEmail.trim());

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

    fetch(`${apiUrl}/payment-methods?t=${Date.now()}`, { cache: 'no-store' })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          // Filter out BTOKEN payment method
          const availableMethods = (data.data || []).filter((pm: any) => pm.kode !== 'BTOKEN');
          setPaymentMethods(availableMethods);

          if (availableMethods.length > 0) {
            setPaymentMethod(availableMethods[0].kode);
          }
        }
      })
      .catch(e => console.error("Failed to fetch payment methods:", e))
      .finally(() => setLoading(false));
  }, []);

  const handleCheckout = async () => {
    if (!dynamicAmount || dynamicAmount < 10000) {
      alert("Nominal top up minimal Rp 10.000");
      return;
    }
    if (!paymentMethod) {
      alert("Pilih metode pembayaran terlebih dahulu");
      return;
    }
    if (!customerPhone) {
      alert("Harap lengkapi Nomor WhatsApp.");
      return;
    }
    if (!canSubmitCheckoutEmail) {
      alert("Harap isi alamat email.");
      return;
    }

    setIsSubmitting(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";
      const res = await fetch(`${apiUrl}/checkout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(session?.user?.accessToken
            ? { "Authorization": `Bearer ${session.user.accessToken}` }
            : {}),
        },
        body: JSON.stringify({
          product_id: 'BTOKEN-DYNAMIC',
          dynamic_amount: dynamicAmount,
          target: 'BTOKEN-TOPUP',
          payment_method: paymentMethod,
          customer_phone: customerPhone,
          customer_email: checkoutEmail || null,
        })
      });

      const data = await res.json();
      if (res.ok && data.status === 'success') {
        const order_id = data.data.order.order_id;
        router.push(`/invoice/${order_id}`);
      } else {
        alert(data.message || "Terjadi kesalahan.");
      }
    } catch (e) {
      alert("Error saat checkout");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading || status === "loading") {
    return <div className="min-h-screen flex items-center justify-center text-white">Loading...</div>;
  }

  if (status === "unauthenticated") {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <div className="mb-6">
        <Link href="/dashboard" className="text-gray-400 hover:text-primary transition-colors flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
          Kembali ke Dashboard
        </Link>
      </div>

      <div className="bg-dark-card p-8 rounded-2xl border border-gray-800 shadow-2xl">
        <div className="flex items-center gap-4 mb-8 border-b border-gray-800 pb-6">
          <div className="w-16 h-16 bg-cyan-500/20 rounded-2xl flex items-center justify-center border border-cyan-500/50">
            <svg className="w-8 h-8 text-cyan-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"></path>
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-extrabold text-white">Top Up DM-Credits (DMC)</h1>
              {/* DMC Logo */}
              <img src="/btoken.png" alt="DMC Logo" className="w-10 h-10 object-contain drop-shadow-[0_0_10px_rgba(6,182,212,0.6)]" />
            </div>
            <p className="text-gray-400 mt-1">Isi DM-Credits (DMC) Anda untuk mempermudah transaksi</p>
          </div>
        </div>

        <div className="space-y-8">
          {/* Nominal Input */}
          <div className="bg-dark-bg p-6 rounded-xl border border-gray-700">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <div className="w-6 h-6 bg-primary text-black rounded-full flex items-center justify-center text-xs">1</div>
              Masukkan Nominal
            </h2>
            <div className="relative">
              <span className="absolute left-4 top-3.5 text-white font-bold">Rp</span>
              <input
                type="number"
                min="10000"
                placeholder="10000"
                className="input input-bordered w-full bg-dark-card text-white border-primary focus:border-primary py-3 pl-12 pr-4 rounded-xl text-lg font-bold shadow-[0_0_15px_rgba(252,213,53,0.1)]"
                value={dynamicAmount}
                onChange={(e) => setDynamicAmount(e.target.value ? parseInt(e.target.value) : "")}
              />
            </div>
            <p className="text-xs text-gray-500 mt-2 ml-1">Minimal pengisian saldo adalah Rp 10.000</p>
          </div>

          {/* Payment Method */}
          <div className="bg-dark-bg p-6 rounded-xl border border-gray-700">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <div className="w-6 h-6 bg-primary text-black rounded-full flex items-center justify-center text-xs">2</div>
              Metode Pembayaran
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {paymentMethods.length === 0 && <p className="text-gray-500 text-sm">Belum ada metode pembayaran tersedia.</p>}
              {paymentMethods.map((pm) => {
                const isSelected = paymentMethod === pm.kode;
                return (
                  <div
                    key={pm.kode}
                    onClick={() => setPaymentMethod(pm.kode)}
                    className={`border ${isSelected ? 'border-primary bg-primary/10' : 'border-gray-700 bg-dark-card'} rounded-lg p-4 cursor-pointer hover:border-primary flex justify-between items-center transition-colors`}
                  >
                    <div>
                      <span className="font-bold text-white text-sm block mb-1">{pm.nama}</span>
                      <span className="text-xs text-gray-400">{pm.keterangan || 'Otomatis dicek'}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Contact & Submit */}
          <div className="bg-dark-bg p-6 rounded-xl border border-gray-700">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <div className="w-6 h-6 bg-primary text-black rounded-full flex items-center justify-center text-xs">3</div>
              Detail Kontak & Bayar
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                {session?.user?.email ? (
                  <div className="rounded-xl border border-gray-700 bg-dark-card px-4 py-3">
                    <p className="text-xs text-gray-400 mb-1">Email akun</p>
                    <p className="text-white font-medium break-all">{session.user.email}</p>
                    <p className="text-xs text-gray-500 mt-1">Email akun login digunakan untuk pembayaran.</p>
                  </div>
                ) : (
                  <input
                    type="email"
                    placeholder="Alamat Email"
                    aria-label="Alamat Email"
                    className="input input-bordered w-full bg-dark-card text-white border-gray-700 focus:border-primary py-3 px-4 rounded-xl"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                  />
                )}
              </div>
              <div>
                <input
                  type="text"
                  placeholder="Nomor WhatsApp (08xxxxxx)"
                  className="input input-bordered w-full bg-dark-card text-white border-gray-700 focus:border-primary py-3 px-4 rounded-xl"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                />
              </div>
            </div>

            {dynamicAmount && dynamicAmount >= 10000 ? (
              <div className="bg-dark-card p-4 rounded-xl border border-gray-700 mb-6 flex justify-between items-center">
                <span className="text-gray-300 font-semibold">Total Pembayaran</span>
                <span className="font-bold text-primary text-xl">Rp {dynamicAmount.toLocaleString('id-ID')}</span>
              </div>
            ) : null}

            <button
              onClick={handleCheckout}
              disabled={isSubmitting || !dynamicAmount || dynamicAmount < 10000}
              className="btn w-full bg-gradient-to-r from-primary to-blue-600 text-black border-none hover:scale-[1.01] transition-transform disabled:opacity-50 py-4 rounded-xl font-extrabold text-lg flex justify-center items-center gap-2 shadow-lg"
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  Memproses...
                </>
              ) : 'Lanjut ke Pembayaran'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
