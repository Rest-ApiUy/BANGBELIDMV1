"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { useParams, useRouter, notFound } from "next/navigation";
import { useSession } from "next-auth/react";

export default function GamePage() {
  const router = useRouter();
  const params = useParams();
  const slug = params.slug as string;
  const { data: session } = useSession();
  
  const [game, setGame] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingError, setLoadingError] = useState("");
  const [isNotFound, setIsNotFound] = useState(false);
  const paymentRef = useRef<HTMLDivElement>(null);
  const [settings, setSettings] = useState<any>({});

  // Form State
  const [targetId, setTargetId] = useState("");
  const [zoneId, setZoneId] = useState("");
  const [validatedNickname, setValidatedNickname] = useState("");
  const [nicknameCountdown, setNicknameCountdown] = useState<number | null>(null);
  const latestCheckId = useRef(0);
  const [showCSModal, setShowCSModal] = useState(false);
  
  const [voucherCode, setVoucherCode] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState<{kode: string, persen_diskon: number} | null>(null);
  const [voucherMessage, setVoucherMessage] = useState({ type: '', text: '' });
  const [isCheckingVoucher, setIsCheckingVoucher] = useState(false);
  
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [paymentMethod, setPaymentMethod] = useState("QRIS");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [checkoutError, setCheckoutError] = useState("");

  // FASE 5: Review produk state
  const [productReviews, setProductReviews] = useState<any>(null);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewMsg, setReviewMsg] = useState({ type: "", text: "" });

  // Ambil ulasan produk setiap kali produk dipilih
  useEffect(() => {
    if (!selectedProduct?.id) { setProductReviews(null); return; }
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";
    fetch(`${apiUrl}/products/${selectedProduct.id}/reviews`, { cache: "no-store" })
      .then(r => r.json())
      .then(d => { if (d.status === "success") setProductReviews(d.data); })
      .catch(() => setProductReviews(null));
  }, [selectedProduct?.id]);

  const submitProductReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reviewRating === 0) { setReviewMsg({ type: "error", text: "Beri rating bintang dulu." }); return; }
    setReviewSubmitting(true); setReviewMsg({ type: "", text: "" });
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";
      const res = await fetch(`${apiUrl}/products/${selectedProduct.id}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${(session?.user as any)?.accessToken}`,
        },
        body: JSON.stringify({ rating: reviewRating, comment: reviewComment }),
      });
      const data = await res.json();
      if (data.status === "success") {
        setReviewMsg({ type: "success", text: "Ulasan berhasil dikirim!" });
        setReviewRating(0); setReviewComment("");
        const r = await fetch(`${apiUrl}/products/${selectedProduct.id}/reviews`, { cache: "no-store" });
        const d = await r.json();
        if (d.status === "success") setProductReviews(d.data);
      } else {
        setReviewMsg({ type: "error", text: data.message || "Gagal mengirim ulasan." });
      }
    } catch {
      setReviewMsg({ type: "error", text: "Terjadi kesalahan jaringan." });
    } finally {
      setReviewSubmitting(false);
    }
  };

  useEffect(() => {
    if (session?.user?.email) {
      setCustomerEmail(session.user.email);
    }
  }, [session]);


  useEffect(() => {
    if (!slug) return;
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";
    fetch(`${apiUrl}/games/${slug}?t=${Date.now()}`, { cache: 'no-store' })
      .then(async res => {
        if (res.status === 404) {
          return { is404: true };
        }
        if (!res.ok) {
          const text = await res.text();
          throw new Error(`HTTP Error ${res.status}: ${text}`);
        }
        return res.json();
      })
      .then(data => {
        if (data?.is404) {
          setIsNotFound(true);
          return;
        }
        if (data.status === 'success') {
          setGame(data.data.game);
          setProducts(data.data.products || []);
        } else {
          setLoadingError(data.message || "Gagal memuat game dari API");
        }
      })
      .catch(e => {
        console.error("Fetch error to:", `${apiUrl}/games/${slug}`, e);
        setLoadingError(`${e.message} (URL: ${apiUrl}/games/${slug})`);
      })
      .finally(() => setLoading(false));

    fetch(`${apiUrl}/payment-methods?t=${Date.now()}`, { cache: 'no-store' })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setPaymentMethods(data.data || []);
          if (data.data && data.data.length > 0) {
              setPaymentMethod(data.data[0].kode);
          }
        }
      })
      .catch(e => console.error("Failed to fetch payment methods:", e));

    fetch(`${apiUrl}/settings?t=${Date.now()}`, { cache: 'no-store' })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setSettings(data.data || {});
        }
      })
      .catch(e => console.error("Failed to fetch settings:", e));
  }, [slug]);

  const zoneIdGames = [
    'mlbb', 'mobile-legends', 'magic-chess', 
    'genshin-impact', 'honkai-star-rail', 
    'ragnarok', 'tower-of-fantasy', 
    'metal-slug-awakening', 'marvel-super-war', 
    'lifeafter', 'omega-legends'
  ];
  const requiresZoneId = game?.slug ? zoneIdGames.some(z => game.slug.includes(z)) : false;
  const isValidationActive = game?.validasi_status == 1 || game?.validasi_status === true || game?.validasi_status === '1' || game?.validasi_status === 'true';

  const checkNickname = async () => {
    if (!targetId) return;
    if (requiresZoneId && !zoneId) return;
    
    const currentCheckId = ++latestCheckId.current;
    
    setNicknameCountdown(3);
    const countdownInterval = setInterval(() => {
      setNicknameCountdown(prev => (prev && prev > 1 ? prev - 1 : prev));
    }, 1000);

    const startTime = Date.now();
    let result = "NOT_FOUND";
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";
      const res = await fetch(`${apiUrl}/games/check-nickname`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          game_code: game.slug,
          user_id: targetId,
          zone_id: zoneId
        })
      });
      const data = await res.json();
      if (data.success && data.data?.username) {
        result = data.data.username;
      }
    } catch (e) {
      console.error("Failed to check nickname");
    } 

    const elapsed = Date.now() - startTime;
    const remainingTime = 3000 - elapsed;
    
    if (remainingTime > 0) {
      await new Promise(resolve => setTimeout(resolve, remainingTime));
    }
    
    clearInterval(countdownInterval);

    // Always clear the interval, only update state if this check is still the latest
    if (currentCheckId === latestCheckId.current) {
      setNicknameCountdown(null);
      setValidatedNickname(result);
    } else {
      // Check was superseded — just clear countdown without updating nickname
      setNicknameCountdown(null);
    }
  };

  useEffect(() => {
    setValidatedNickname("");
    setNicknameCountdown(null);
    latestCheckId.current++; // Invalidate any pending checks
    
    const delayDebounceFn = setTimeout(() => {
      if (targetId && (!requiresZoneId || (requiresZoneId && zoneId))) {
        if (isValidationActive) {
          checkNickname();
        }
      }
    }, 1200); // Wait 1200ms for user to stop typing before starting the process
    return () => clearTimeout(delayDebounceFn);
  }, [targetId, zoneId, requiresZoneId, game]);

  const handleApplyVoucher = async () => {
    if (!voucherCode) return;
    setIsCheckingVoucher(true);
    setVoucherMessage({ type: '', text: '' });
    
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";
      const res = await fetch(`${apiUrl}/vouchers/check`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kode: voucherCode })
      });
      const data = await res.json();
      if (res.ok && data.status === 'success') {
        setAppliedVoucher(data.data);
        setVoucherMessage({ type: 'success', text: `Voucher berhasil digunakan! Diskon ${data.data.persen_diskon}%` });
      } else {
        setAppliedVoucher(null);
        setVoucherMessage({ type: 'error', text: data.message || "Voucher tidak valid" });
      }
    } catch (e) {
      setAppliedVoucher(null);
      setVoucherMessage({ type: 'error', text: "Terjadi kesalahan koneksi" });
    } finally {
      setIsCheckingVoucher(false);
    }
  };

  const isVoucher = game?.kategori === 'Voucher';

  const handlePreCheckout = () => {
    setFormError("");
    setCheckoutError("");
    if (!selectedProduct || !customerPhone || !customerEmail) {
      setFormError("Harap lengkapi Nominal Top Up, Email, dan Nomor WhatsApp terlebih dahulu.");
      return;
    }
    if (!isVoucher && !targetId) {
      setFormError("Harap lengkapi Data Akun terlebih dahulu.");
      return;
    }
    if (!isVoucher && requiresZoneId && !zoneId) {
      setFormError("Harap isi Server (Zone ID) terlebih dahulu.");
      return;
    }
    if (!isVoucher && isValidationActive && (!validatedNickname || validatedNickname === "NOT_FOUND")) {
      setFormError("Harap pastikan Data Akun (User ID / Server) valid dan Nickname ditemukan sebelum melanjutkan.");
      return;
    }
    setShowConfirmModal(true);
  };

  const handleCheckout = async () => {
    if ((!isVoucher && !targetId) || !selectedProduct || !customerPhone || !customerEmail) {
      return;
    }
    
    setIsSubmitting(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";
      
      const headers: any = {
        "Content-Type": "application/json"
      };
      if (session?.user?.accessToken) {
        headers["Authorization"] = `Bearer ${session.user.accessToken}`;
      }

      const res = await fetch(`${apiUrl}/checkout`, {
        method: "POST",
        headers: headers,
        body: JSON.stringify({
          product_id: selectedProduct.id,
          target: isVoucher ? customerPhone : targetId,
          zone_id: (!isVoucher && requiresZoneId) ? zoneId : '',
          target_name: isVoucher ? 'Voucher' : validatedNickname,
          payment_method: paymentMethod,
          customer_phone: customerPhone,
          customer_email: customerEmail,
          voucher_code: appliedVoucher?.kode || null,
        })
      });

      const data = await res.json();
      if (res.ok && data.status === 'success') {
        const order_id = data.data.order.order_id;
        router.push(`/invoice/${order_id}`);
      } else {
        setCheckoutError(data.message || "Terjadi kesalahan yang tidak diketahui.");
      }
    } catch (e) {
      setCheckoutError("Koneksi gagal. Silakan periksa jaringan Anda dan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isNotFound) {
    notFound();
  }

  if (loading) return <div className="min-h-screen pt-24 text-center">Loading...</div>;
  if (loadingError) return <div className="min-h-screen pt-24 text-center text-red-500 text-xl font-bold">{loadingError}</div>;
  if (!game) return <div className="min-h-screen pt-24 text-center">Game tidak ditemukan.</div>;

  const getImageUrl = (path: string | null) => {
    if (!path) return "/favicon.ico"; // Fallback to local icon instead of external dummy
    if (path.startsWith('http')) return path;
    if (path.startsWith('/')) return `http://127.0.0.1:8000${path}`;
    return `http://127.0.0.1:8000/storage/${path}`;
  };

  // Detect category type (UC, Diamond, dll)
  const getCategoryType = (name: string): string => {
    const lower = name.toLowerCase();
    if (lower.includes('member') || lower.includes('starlight') || lower.includes('twilight')) return 'Membership & Pass';
    if (lower.includes('pass') && !lower.includes('bypass')) return 'Pass';
    if (lower.includes('diamond') || lower.includes(' dm ') || lower.endsWith(' dm')) return 'Diamond';
    if (lower.includes(' uc') || lower.endsWith(' uc') || lower.startsWith('uc ')) return 'UC';
    if (lower.includes('vp') || lower.includes('valorant point')) return 'Valorant Points';
    if (lower.includes(' cp') || lower.endsWith(' cp')) return 'CP';
    if (lower.includes('token')) return 'Token';
    if (lower.includes('coin') || lower.includes('koin')) return 'Coin';
    if (lower.includes('gold') && !lower.includes('golden')) return 'Gold';
    if (lower.includes('gems')) return 'Gems';
    if (lower.includes('cash')) return 'Cash';
    if (lower.includes('credit')) return 'Credit';
    if (lower.includes('point')) return 'Points';
    return 'Lainnya';
  };

  // Detect sub-brand/variant from product name
  // Strips out the quantity/number suffix and returns the brand prefix
  // e.g. "PUBG Mobile Global 60 UC" → "PUBG Mobile Global"
  // e.g. "PUBG MOBILE 60 UC" → "PUBG MOBILE"
  const getSubBrand = (name: string): string => {
    // Remove trailing number+unit patterns like "60 UC", "100 Diamond", "1.000 Gold", etc.
    const cleaned = name
      .replace(/[\d.,]+\s*(UC|Diamonds?|DM|Gold|Gems?|Cash|CP|VP|Coins?|Koins?|Points?|Credits?|Tokens?|GB|MB|Hari|Days?|Bulan|Months?|rb|k|jt)\s*$/i, '')
      .replace(/[\d.,]+\+?[\d.,]*\s*$/i, '') // trailing number
      .trim();
    return cleaned || name;
  };

  // Two-level group: { category: { subBrand: Product[] } }
  const sortedProducts = [...products].sort((a, b) => parseFloat(a.harga_jual) - parseFloat(b.harga_jual));

  type SubBrandMap = Record<string, any[]>;
  type GroupedMap = Record<string, SubBrandMap>;

  const groupedProducts: GroupedMap = sortedProducts.reduce((acc, p) => {
    const cat = getCategoryType(p.nama);
    const sub = getSubBrand(p.nama);
    if (!acc[cat]) acc[cat] = {};
    if (!acc[cat][sub]) acc[cat][sub] = [];
    acc[cat][sub].push(p);
    return acc;
  }, {} as GroupedMap);

  return (
    <div className="flex flex-col min-h-screen bg-dark-bg pb-24">
      {/* Hero Banner */}
      <div className="relative h-64 md:h-80 w-full overflow-hidden">
        <Image 
          src={getImageUrl(game.banner)}
          alt={game.nama}
          fill 
          className="object-cover opacity-50"
          priority
          unoptimized
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-bg to-transparent"></div>
        <div className="absolute bottom-0 left-0 right-0 p-4 md:p-8 container mx-auto">
          <div className="flex items-end gap-6">
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-2xl overflow-hidden border-4 border-dark-bg relative shrink-0 bg-dark-card">
              <Image 
                src={getImageUrl(game.gambar)}
                alt={game.nama}
                fill
                className="object-cover"
                unoptimized
              />
              <img src="/border-overlay.png" alt="border overlay" className="absolute inset-0 w-full h-full object-fill pointer-events-none z-10" />
            </div>
            <div className="pb-2 md:pb-4 relative z-10">
              <h1 className="text-3xl md:text-5xl font-extrabold text-white uppercase tracking-wider text-shadow-lg">{game.nama}</h1>
              <p className="text-primary font-medium text-sm md:text-base">{game.brand}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-8 md:mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Mobile Only: Rating & Cara Top Up */}
          <div className="order-0 lg:hidden space-y-6">
            {/* Informasi & Rating Produk */}
            <div className="bg-dark-card rounded-2xl p-6 border border-gray-800 shadow-xl relative overflow-hidden">
              <div className="absolute -top-10 -right-10 w-24 h-24 bg-primary/20 blur-2xl rounded-full"></div>
              
              <div className="flex items-center gap-4 mb-4 relative z-10">
                <div className="flex flex-col">
                  <span className="text-xs text-gray-500 mb-1">Rating & Ulasan (Global)</span>
                  <div className="flex items-center gap-2">
                    <div className="flex text-yellow-400 text-sm">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
                    </div>
                    <span className="font-bold text-white">4.9/5</span>
                    <span className="text-xs text-gray-500">(99+ Ulasan)</span>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => setShowCSModal(true)}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white font-medium transition-colors relative z-10"
              >
                <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"></path></svg>
                Customer Support
              </button>
            </div>

            {/* Cara Top Up */}
            <div className="bg-dark-card rounded-2xl p-6 border border-gray-800 shadow-xl relative z-10">
              <h3 className="text-lg font-bold text-white mb-4 border-b border-gray-800 pb-2">Cara Top Up</h3>
              <ol className="list-decimal list-inside space-y-3 text-sm text-gray-300">
                <li>{game?.kategori === 'Games' ? 'Masukkan ID Player Kamu' : (game?.kategori === 'PLN' ? 'Masukkan ID Pelanggan / No. Meter' : 'Masukkan Nomor Tujuan')}</li>
                <li>Pilih Nominal yang diinginkan</li>
                <li>Pilih Metode Pembayaran</li>
                <li>Masukkan nomor WhatsApp kamu yang aktif</li>
                <li>Klik Beli Sekarang & selesaikan pembayaran</li>
                <li>Item akan masuk secara otomatis</li>
              </ol>
            </div>
          </div>

          {/* Left Column (Desktop) / Bottom Column (Mobile) */}
          <div className="order-3 lg:order-1 lg:col-span-1 space-y-6">
            
            {/* Desktop Only: Rating & Cara Top Up */}
            <div className="hidden lg:block space-y-6">
              {/* Informasi & Rating Produk */}
              <div className="bg-dark-card rounded-2xl p-6 border border-gray-800 shadow-xl relative overflow-hidden">
                <div className="absolute -top-10 -right-10 w-24 h-24 bg-primary/20 blur-2xl rounded-full"></div>
                
                <div className="flex items-center gap-4 mb-4 relative z-10">
                  <div className="flex flex-col">
                    <span className="text-xs text-gray-500 mb-1">Rating & Ulasan (Global)</span>
                    <div className="flex items-center gap-2">
                      <div className="flex text-yellow-400 text-sm">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
                      </div>
                      <span className="font-bold text-white">4.9/5</span>
                      <span className="text-xs text-gray-500">(99+ Ulasan)</span>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => setShowCSModal(true)}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white font-medium transition-colors relative z-10"
                >
                  <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"></path></svg>
                  Customer Support
                </button>
              </div>

              {/* Cara Top Up (Existing) */}
              <div className="bg-dark-card rounded-2xl p-6 border border-gray-800 shadow-xl relative z-10">
                <h3 className="text-lg font-bold text-white mb-4 border-b border-gray-800 pb-2">Cara Top Up</h3>
                <ol className="list-decimal list-inside space-y-3 text-sm text-gray-300">
                  <li>{game?.kategori === 'Games' ? 'Masukkan ID Player Kamu' : (game?.kategori === 'PLN' ? 'Masukkan ID Pelanggan / No. Meter' : 'Masukkan Nomor Tujuan')}</li>
                  <li>Pilih Nominal yang diinginkan</li>
                  <li>Pilih Metode Pembayaran</li>
                  <li>Masukkan nomor WhatsApp kamu yang aktif</li>
                  <li>Klik Beli Sekarang & selesaikan pembayaran</li>
                  <li>Item akan masuk secara otomatis</li>
                </ol>
              </div>
            </div>

            {/* Informasi Pembelian (Order Summary) - Sticky */}
            <div className="sticky top-24 z-10">
              <div className="bg-dark-card rounded-2xl p-6 border border-gray-800 shadow-xl transition-all duration-300">
                <h3 className="text-lg font-bold text-white mb-4 border-b border-gray-800 pb-2 flex items-center gap-2">
                  <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path></svg>
                  Informasi Pembelian
                </h3>
                
                {selectedProduct ? (
                  <div className="space-y-3 animate-in fade-in duration-300">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Item</span>
                      <span className="font-semibold text-white text-right">{selectedProduct.nama}</span>
                    </div>
                    
                    {validatedNickname && validatedNickname !== "NOT_FOUND" && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Nickname</span>
                        <span className="font-semibold text-white text-right">{validatedNickname}</span>
                      </div>
                    )}

                    {customerPhone && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Detail Kontak</span>
                        <span className="font-semibold text-white text-right">{customerPhone}</span>
                      </div>
                    )}

                    {customerEmail && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Email</span>
                        <span className="font-semibold text-white text-right">{customerEmail}</span>
                      </div>
                    )}

                    {paymentMethod && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Metode Pembayaran</span>
                        <span className="font-semibold text-white text-right">
                          {paymentMethods.find(pm => pm.kode === paymentMethod)?.nama || paymentMethod}
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between text-sm items-center">
                      <span className="text-gray-400">Harga</span>
                      <div className="flex flex-col items-end gap-1">
                        {appliedVoucher ? (
                          <div className="flex items-center gap-2">
                            <span className="bg-red-500/20 text-red-400 text-[10px] px-1.5 py-0.5 rounded font-bold border border-red-500/30">
                              -{appliedVoucher.persen_diskon}%
                            </span>
                            <span className="text-sm text-red-500 line-through font-bold">
                              Rp {parseFloat(selectedProduct.harga_jual).toLocaleString('id-ID')}
                            </span>
                          </div>
                        ) : (
                          <span className="font-semibold text-white">
                            Rp {parseFloat(selectedProduct.harga_jual).toLocaleString('id-ID')}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="border-t border-gray-800 pt-3 mt-3">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300 font-bold">Total Pembayaran</span>
                        <span className="text-xl font-bold text-primary">
                          Rp {
                            appliedVoucher 
                            ? Math.floor(parseFloat(selectedProduct.harga_jual) - (parseFloat(selectedProduct.harga_jual) * appliedVoucher.persen_diskon / 100)).toLocaleString('id-ID') 
                            : parseFloat(selectedProduct.harga_jual).toLocaleString('id-ID')
                          }
                        </span>
                      </div>
                    </div>

                    {formError && (
                      <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-3 animate-fade-in">
                        <svg className="w-5 h-5 text-red-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                        <p className="text-red-300 text-xs">{formError}</p>
                      </div>
                    )}

                    <button 
                      onClick={handlePreCheckout}
                      disabled={isSubmitting}
                      className="btn w-full mt-4 bg-gradient-to-r from-primary to-blue-600 text-black border-none hover:scale-[1.01] transition-transform disabled:opacity-50 py-3 rounded-lg font-bold"
                    >
                      Beli Sekarang
                    </button>
                  </div>
                ) : (
                  <div className="py-8 text-center flex flex-col items-center justify-center animate-in fade-in duration-300">
                    <svg className="w-12 h-12 text-gray-700 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                    <p className="text-gray-500 text-sm">Belum ada produk yang dipilih</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Checkout Steps */}
          <div className="order-1 lg:order-2 lg:col-span-2 space-y-8">
            
            {/* Step 1: User ID */}
            <div className="bg-dark-card rounded-2xl p-6 border border-gray-800 shadow-xl relative">
                <div className="absolute -left-3 -top-3 w-8 h-8 bg-primary rounded-full flex items-center justify-center font-bold text-black border-4 border-dark-bg">1</div>
                
                {isVoucher ? (
                  <>
                    <h2 className="text-xl font-bold text-white mb-2 ml-4">Informasi Pengiriman</h2>
                    <div className="ml-4 p-4 bg-primary/10 border border-primary/20 rounded-xl flex items-start gap-3 mt-4">
                      <svg className="w-6 h-6 text-primary shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                      <div>
                        <h4 className="text-white font-bold mb-1">Produk ini berbentuk Voucher</h4>
                        <p className="text-gray-400 text-sm">Kode Voucher / Serial Number (SN) akan dikirimkan otomatis melalui WhatsApp setelah pembayaran berhasil, dan juga dapat dilihat di halaman Invoice pesanan Anda.</p>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <h2 className="text-xl font-bold text-white mb-4 ml-4">{game?.kategori === 'Games' ? 'Masukkan Data Akun' : (game?.kategori === 'PLN' ? 'Nomor Pelanggan PLN' : 'Nomor Tujuan')}</h2>
                    <div className={`grid ${requiresZoneId ? 'grid-cols-3' : 'grid-cols-1'} gap-4`}>
                      <div className={requiresZoneId ? 'col-span-2' : 'col-span-1'}>
                        <input 
                          type="text" 
                          placeholder={game?.kategori === 'Games' ? 'Masukkan ID' : (game?.kategori === 'PLN' ? 'ID Pelanggan / No. Meter' : 'Nomor Tujuan (Contoh: 0812...)')} 
                          className="input input-bordered w-full bg-dark-card text-white border-gray-700 focus:border-primary py-2 px-3 rounded-md" 
                          value={targetId}
                          inputMode={game?.tipe_target === 'number' ? 'numeric' : 'text'}
                          onChange={(e) => {
                            let val = e.target.value;
                            if (game?.tipe_target === 'number') {
                              val = val.replace(/\D/g, ''); // Hapus semua karakter selain angka
                            }
                            setTargetId(val);
                          }}
                        />
                      </div>
                      {requiresZoneId && (
                        <div className="col-span-1">
                          <input 
                            type="text" 
                            placeholder="Server (Zone ID)" 
                            className="input input-bordered w-full bg-dark-card text-white border-gray-700 focus:border-primary py-2 px-3 rounded-md" 
                            value={zoneId}
                            onChange={(e) => setZoneId(e.target.value)}
                          />
                        </div>
                      )}
                    </div>
                    
                    {isValidationActive ? (
                      nicknameCountdown !== null ? (
                        <div className="mt-3 ml-1 text-yellow-400 text-sm font-semibold flex items-center gap-2">
                          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          {nicknameCountdown > 1 ? `Pengecekan otomatis dalam ${nicknameCountdown} detik...` : 'Memeriksa Nickname...'}
                        </div>
                      ) : validatedNickname === "NOT_FOUND" ? (
                        <div className="mt-3 ml-1 text-red-500 text-sm font-bold flex items-center gap-2">
                          Unknown User ❌
                        </div>
                      ) : validatedNickname ? (
                        <div className="mt-3 ml-1 text-green-400 text-sm font-bold flex items-center gap-2">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"></path></svg>
                          Nickname: {validatedNickname}
                        </div>
                      ) : (
                        game?.kategori === 'Games' ? (
                          <p className="text-xs text-gray-500 mt-3 ml-1 italic">Untuk mengetahui User ID Anda, silahkan klik menu profile dibagian kiri atas pada menu utama game.</p>
                        ) : (
                          <p className="text-xs text-gray-500 mt-3 ml-1 italic">Pastikan nomor tujuan yang Anda masukkan sudah benar.</p>
                        )
                      )
                    ) : (
                      game?.kategori === 'Games' ? (
                        <p className="text-xs text-gray-500 mt-3 ml-1 italic">Untuk mengetahui User ID Anda, silahkan klik menu profile dibagian kiri atas pada menu utama game.</p>
                      ) : (
                        <p className="text-xs text-gray-500 mt-3 ml-1 italic">Pastikan nomor tujuan yang Anda masukkan sudah benar.</p>
                      )
                    )}
                  </>
                )}
              </div>

            {/* Step 2: Select Nominal */}
            <div className="bg-dark-card rounded-2xl p-6 border border-gray-800 shadow-xl relative">
              <div className="absolute -left-3 -top-3 w-8 h-8 bg-primary rounded-full flex items-center justify-center font-bold text-black border-4 border-dark-bg">2</div>
              <h2 className="text-xl font-bold text-white mb-4 ml-4">Pilih Nominal Top Up</h2>
              
              <div className="space-y-8">
                  <>
                    {products.length === 0 && <p className="text-gray-500">Belum ada produk untuk game ini.</p>}
                    
                    {Object.entries(groupedProducts).map(([category, subBrands]) => {
                      const subEntries = Object.entries(subBrands);
                      // Jika hanya 1 sub-brand, tidak perlu tampilkan sub-header
                      const showSubHeaders = subEntries.length > 1;

                      return (
                        <div key={category}>
                          {/* Category Header */}
                          <h3 className="text-lg font-bold text-primary mb-4 flex items-center gap-2">
                            <div className="w-2 h-6 bg-primary rounded-full"></div>
                            {category}
                          </h3>

                          <div className="space-y-5">
                            {subEntries.map(([subBrand, items]) => (
                              <div key={subBrand}>
                                {/* Sub-brand header — hanya tampil jika ada lebih dari 1 varian */}
                                {showSubHeaders && (
                                  <div className="flex items-center gap-2 mb-3">
                                    <div className="w-1 h-4 bg-gray-500 rounded-full"></div>
                                    <span className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
                                      {subBrand}
                                    </span>
                                    <div className="flex-1 h-px bg-gray-800"></div>
                                  </div>
                                )}

                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                  {items.map((p: any) => (
                                    <div 
                                      key={p.id} 
                                      onClick={() => {
                                        setSelectedProduct(p);
                                        setTimeout(() => {
                                          paymentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                        }, 100);
                                      }}
                                      className={`border ${
                                        selectedProduct?.id === p.id
                                          ? 'border-primary bg-primary/10'
                                          : 'border-gray-700 bg-dark-card'
                                      } rounded-xl p-4 cursor-pointer hover:border-primary transition-all relative overflow-hidden`}
                                    >
                                      {selectedProduct?.id === p.id && (
                                        <div className="absolute top-0 right-0 bg-primary text-black text-[10px] font-bold px-2 py-1 rounded-bl-lg">Terpilih</div>
                                      )}
                                      <h4 className="font-bold text-white text-sm mb-1 leading-tight">{p.nama}</h4>
                                      <p className="text-primary font-semibold text-sm">Rp {parseFloat(p.harga_jual).toLocaleString('id-ID')}</p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </>
              </div>
            </div>

            {/* Step 3: Payment Method */}
            <div ref={paymentRef} className="bg-dark-card rounded-2xl p-6 border border-gray-800 shadow-xl relative">
              <div className="absolute -left-3 -top-3 w-8 h-8 bg-primary rounded-full flex items-center justify-center font-bold text-black border-4 border-dark-bg">3</div>
              <h2 className="text-xl font-bold text-white mb-4 ml-4">Pilih Pembayaran</h2>
              
              <div className="space-y-4">
                <div className="collapse collapse-arrow border border-gray-700 bg-dark-card text-white rounded-xl overflow-hidden">
                  <input type="radio" name="payment-accordion" defaultChecked /> 
                  <div className="collapse-title text-md font-medium text-white flex items-center gap-2 p-4">
                    <span>💰 E-Wallet & QRIS</span>
                  </div>
                  <div className="collapse-content px-4 pb-4"> 
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {paymentMethods.length === 0 && <p className="text-gray-500 text-sm">Belum ada metode pembayaran tersedia.</p>}
                      {paymentMethods.map((pm) => {
                        const isSelected = paymentMethod === pm.kode;
                        const serviceFee = 0; // Biaya admin bisa disesuaikan nanti
                        const productPrice = selectedProduct ? parseFloat(selectedProduct.harga_jual) : 0;
                        const total = productPrice + serviceFee;
                        
                        return (
                          <div 
                            key={pm.kode}
                            onClick={() => setPaymentMethod(pm.kode)}
                            className={`border ${isSelected ? 'border-primary bg-primary/10' : 'border-gray-700 bg-dark-card'} rounded-lg p-3 cursor-pointer hover:border-primary flex justify-between items-center transition-colors`}
                          >
                            <div>
                              <span className="font-bold text-white text-sm block mb-1">{pm.nama}</span>
                              {selectedProduct ? (
                                <span className="text-primary font-bold text-sm">Rp {total.toLocaleString('id-ID')}</span>
                              ) : (
                                <span className="text-gray-500 text-xs">Pilih nominal dulu</span>
                              )}
                            </div>
                            {selectedProduct && (
                              <div className="text-right">
                                <span className="text-xs text-gray-400 block">Harga: Rp {productPrice.toLocaleString('id-ID')}</span>
                                <span className="text-xs text-gray-500 block">Biaya: Rp {serviceFee.toLocaleString('id-ID')}</span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 4: Voucher */}
            <div className="bg-dark-card rounded-2xl p-6 border border-gray-800 shadow-xl relative">
              <div className="absolute -left-3 -top-3 w-8 h-8 bg-primary rounded-full flex items-center justify-center font-bold text-black border-4 border-dark-bg">4</div>
              <h2 className="text-xl font-bold text-white mb-4 ml-4">Voucher Promo <span className="text-gray-500 text-sm font-normal">(Opsional)</span></h2>
              
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="Ketik Kode Voucher" 
                  className="input input-bordered w-full bg-dark-card text-white border-gray-700 focus:border-primary py-3 px-4 rounded-xl uppercase" 
                  value={voucherCode}
                  onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                  disabled={appliedVoucher !== null}
                />
                {appliedVoucher ? (
                  <button 
                    onClick={() => { setAppliedVoucher(null); setVoucherCode(""); setVoucherMessage({type:'', text:''}); }}
                    className="btn bg-red-600 hover:bg-red-700 text-white border-none py-3 px-6 rounded-xl font-bold"
                  >
                    Batal
                  </button>
                ) : (
                  <button 
                    onClick={handleApplyVoucher}
                    disabled={isCheckingVoucher || !voucherCode}
                    className="btn bg-primary hover:bg-primary/80 text-black border-none py-3 px-6 rounded-xl font-bold disabled:opacity-50"
                  >
                    {isCheckingVoucher ? 'Cek...' : 'Pakai'}
                  </button>
                )}
              </div>
              {voucherMessage.text && (
                <p className={`text-xs mt-2 ml-1 font-semibold ${voucherMessage.type === 'success' ? 'text-green-400' : 'text-red-500'}`}>
                  {voucherMessage.text}
                </p>
              )}
            </div>

            {/* Step 5: Checkout */}
            <div className="bg-dark-card rounded-2xl p-6 border border-gray-800 shadow-xl relative">
              <div className="absolute -left-3 -top-3 w-8 h-8 bg-primary rounded-full flex items-center justify-center font-bold text-black border-4 border-dark-bg">5</div>
              <h2 className="text-xl font-bold text-white mb-4 ml-4">Detail Kontak & Checkout</h2>
              
              <div className="mb-4 space-y-4">

                {!session && (
                  <div>
                    <input 
                      type="email" 
                      placeholder="Alamat Email" 
                      className="input input-bordered w-full bg-dark-card text-white border-gray-700 focus:border-primary py-3 px-4 rounded-xl" 
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                    />
                    <p className="text-xs text-gray-500 mt-1 ml-1">Bukti pembayaran akan dikirimkan ke email Anda.</p>
                  </div>
                )}
                <div className="mt-4">
                  <div className="flex relative">
                    <span className="inline-flex items-center px-4 rounded-l-xl border border-r-0 border-gray-700 bg-gray-800 text-gray-400 font-bold">
                      +62
                    </span>
                    <input 
                      type="tel" 
                      placeholder="8960xxxx" 
                      className="input input-bordered w-full bg-dark-card text-white border-gray-700 focus:border-primary py-3 px-4 rounded-l-none rounded-r-xl" 
                      value={customerPhone.startsWith('62') ? customerPhone.substring(2) : customerPhone.startsWith('0') ? customerPhone.substring(1) : customerPhone}
                      onChange={(e) => {
                        let val = e.target.value.replace(/\D/g, ''); // Hanya izinkan angka
                        if (val.startsWith('0')) val = val.substring(1);
                        setCustomerPhone(val ? '62' + val : '');
                      }}
                    />
                  </div>
                  <div className="mt-3 text-xs text-gray-400 bg-yellow-500/10 border border-yellow-500/20 p-3 rounded-xl">
                    <p className="text-yellow-500 font-bold mb-1">**Nomor ini akan dihubungi jika terjadi masalah</p>
                    <p>Pastikan nomor WhatsApp benar, agar kami bisa menghubungi jika transaksi bermasalah. Tulis tanpa angka 0 di depan. Contoh: +628960xxxx</p>
                  </div>
                </div>
              </div>
              
            </div>

          </div>
        </div>
      </div>

      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-dark-card rounded-2xl border border-gray-700 w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="bg-dark-card p-4 border-b border-gray-700 flex justify-between items-center">
              <h3 className="text-xl font-bold text-white">Konfirmasi Pesanan</h3>
              <button onClick={() => setShowConfirmModal(false)} className="text-gray-400 hover:text-white transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="flex justify-between items-center border-b border-gray-700 pb-3">
                <span className="text-gray-400">Layanan</span>
                <span className="font-bold text-white text-right">{game?.nama}</span>
              </div>
              <div className="flex justify-between items-center border-b border-gray-700 pb-3">
                <span className="text-gray-400">Item</span>
                <span className="font-bold text-white text-right">{selectedProduct?.nama}</span>
              </div>
              <div className="flex justify-between items-center border-b border-gray-700 pb-3">
                <span className="text-gray-400">{game?.kategori === 'Games' ? 'User ID' : (game?.kategori === 'PLN' ? 'ID Pelanggan' : 'Nomor Tujuan')}</span>
                <span className="font-bold text-white text-right">{requiresZoneId ? `${targetId} (${zoneId})` : targetId}</span>
              </div>
              {game?.kategori === 'Games' && isValidationActive && (
                <div className="flex justify-between items-center border-b border-gray-700 pb-3">
                  <span className="text-gray-400">Nickname</span>
                  <span className={`font-bold text-right ${validatedNickname === 'NOT_FOUND' ? 'text-red-500' : 'text-primary'}`}>
                    {validatedNickname === 'NOT_FOUND' ? 'Unknown User' : (validatedNickname || "-")}
                  </span>
                </div>
              )}
              <div className="flex justify-between items-center border-b border-gray-700 pb-3">
                <span className="text-gray-400">Pembayaran</span>
                <span className="font-bold text-white text-right">{paymentMethods.find(p => p.kode === paymentMethod)?.nama || paymentMethod}</span>
              </div>
              <div className="flex justify-between items-center bg-dark-card p-4 rounded-xl border border-gray-700 mt-6">
                <div className="flex flex-col">
                  <span className="text-gray-300 font-semibold">Total Tagihan</span>
                  {appliedVoucher && <span className="text-xs text-green-400">Termasuk Diskon {appliedVoucher.persen_diskon}%</span>}
                </div>
                <div className="text-right">
                  {appliedVoucher && (
                    <span className="text-sm text-gray-500 line-through block mb-1">Rp {selectedProduct ? parseFloat(selectedProduct.harga_jual).toLocaleString('id-ID') : 0}</span>
                  )}
                  <span className="font-bold text-primary text-xl">Rp {selectedProduct ? (parseFloat(selectedProduct.harga_jual) * (1 - (appliedVoucher?.persen_diskon || 0) / 100)).toLocaleString('id-ID') : 0}</span>
                </div>
              </div>
              <p className="text-xs text-gray-500 text-center mt-4 italic">Pastikan data akun Anda sudah benar. Pesanan yang diproses tidak dapat dibatalkan.</p>
            </div>

            {checkoutError && (
              <div className="px-6 pb-2">
                <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-3 animate-fade-in shadow-[0_0_15px_rgba(239,68,68,0.2)]">
                  <svg className="w-5 h-5 text-red-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                  <div>
                    <h4 className="text-red-400 font-bold text-sm">Gagal Memproses Pesanan</h4>
                    <p className="text-red-300 text-xs mt-1 leading-relaxed">{checkoutError}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="p-4 bg-dark-card border-t border-gray-700 flex gap-3">
              <button 
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 py-3 rounded-xl font-bold text-gray-300 bg-gray-800 hover:bg-gray-700 transition-colors"
                disabled={isSubmitting}
              >
                Batal
              </button>
              <button 
                onClick={handleCheckout}
                disabled={isSubmitting}
                className="flex-1 py-3 rounded-xl font-bold text-black bg-gradient-to-r from-primary to-blue-600 hover:scale-[1.02] transition-transform flex justify-center items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    Memproses...
                  </>
                ) : 'Bayar Sekarang'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Customer Support Modal */}
      {showCSModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-dark-card rounded-2xl border border-gray-700 w-full max-w-sm overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="bg-dark-card p-4 border-b border-gray-700 flex justify-between items-center">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"></path></svg>
                Customer Support
              </h3>
              <button onClick={() => setShowCSModal(false)} className="text-gray-400 hover:text-white transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>
            
            <div className="p-6 flex flex-col gap-3">
              <a href={`https://wa.me/62${settings?.wa_admin?.startsWith('0') ? settings.wa_admin.substring(1) : settings?.wa_admin || '83800128505'}`} target="_blank" rel="noopener noreferrer" className="btn w-full bg-green-500 hover:bg-green-600 text-white border-none py-3 rounded-xl flex items-center gap-3">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12.031 21.172c-1.859 0-3.682-.486-5.276-1.408l-5.855 1.536 1.564-5.706c-1.011-1.637-1.543-3.525-1.543-5.462 0-5.597 4.557-10.155 10.155-10.155 2.664 0 5.167 1.037 7.049 2.919 1.882 1.882 2.919 4.385 2.919 7.049 0 5.598-4.556 10.155-10.155 10.155zm-5.276-2.585l.343.204c1.472.875 3.167 1.336 4.933 1.336 4.933 0 8.948-4.015 8.948-8.948 0-2.39-.931-4.636-2.62-6.326-1.689-1.69-3.935-2.622-6.326-2.622-4.932 0-8.947 4.015-8.947 8.948 0 1.766.46 3.461 1.335 4.932l.205.343-1.026 3.743 3.834-1.008zm7.551-5.111c-.266-.134-1.579-.78-1.824-.87-.245-.089-.423-.134-.6.134-.178.267-.69 .87-.846 1.049-.156.178-.312.2-.578.067-.267-.134-1.127-.416-2.146-1.321-.792-.705-1.327-1.576-1.483-1.844-.156-.267-.017-.411.116-.544.12-.12.267-.312.401-.468.133-.156.178-.267.267-.445.089-.178.044-.334-.022-.467-.067-.134-.6-.1.446-1.446-.822-.266-.192-.544-.192-.777 0l-.134-.023c-.222 0-.578.044-.889.378-.311.334-1.178 1.157-1.178 2.825 0 1.668 1.2 3.28 1.378 3.502.178.223 2.396 3.659 5.808 5.132.812.35 1.445.56 1.939.717.816.26 1.558.223 2.141.135.653-.099 2.002-.82 2.285-1.611.284-.792.284-1.47.2-1.613-.085-.143-.307-.232-.574-.365z"/></svg>
                WhatsApp
              </a>
              <a href={settings?.telegram || "https://t.me/bangbelidm"} target="_blank" rel="noopener noreferrer" className="btn w-full bg-blue-500 hover:bg-blue-600 text-white border-none py-3 rounded-xl flex items-center gap-3">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69.01-.03.01-.14-.07-.19-.08-.05-.19-.02-.27 0-.11.03-1.84 1.18-5.21 3.45-.49.34-.94.5-1.35.49-.45-.01-1.32-.26-1.96-.46-.79-.26-1.41-.39-1.36-.83.03-.23.34-.47.93-.72 3.63-1.58 6.06-2.63 7.27-3.13 3.46-1.43 4.18-1.68 4.65-1.69.1 0 .34.02.48.13.12.1.15.24.16.35-.01.07-.01.21-.02.26z"/></svg>
                Telegram
              </a>
              <a href="/contact" className="btn w-full bg-gray-800 hover:bg-gray-700 text-white border-none py-3 rounded-xl flex items-center gap-3">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                Form Hubungi Kami
              </a>
              <button 
                onClick={() => setShowCSModal(false)}
                className="btn w-full bg-transparent hover:bg-gray-800 text-gray-400 border border-gray-700 mt-2 py-3 rounded-xl"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
      {/* FASE 5: Ulasan & Rating Produk */}
      <div className="mt-10 bg-dark-card border border-gray-800 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-1">⭐ Ulasan Produk</h3>
        {!selectedProduct ? (
          <p className="text-gray-500 text-sm mt-3">Pilih produk terlebih dahulu untuk melihat ulasan.</p>
        ) : (
          <>
            <p className="text-gray-500 text-xs mb-4">{selectedProduct.nama}</p>
            {productReviews && productReviews.total > 0 ? (
              <div className="flex flex-wrap items-center gap-6 mb-6 pb-5 border-b border-gray-800">
                <div className="text-center">
                  <p className="text-4xl font-extrabold text-primary">{productReviews.avg_rating}</p>
                  <div className="flex gap-0.5 my-1 justify-center">
                    {Array(5).fill(0).map((_, i) => (
                      <svg key={i} className={`w-4 h-4 ${i < Math.round(productReviews.avg_rating) ? "text-yellow-400" : "text-gray-600"}`} fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500">{productReviews.total} ulasan</p>
                </div>
                <div className="flex-1 min-w-[150px]">
                  {[5, 4, 3, 2, 1].map((star) => {
                    const cnt = productReviews.distribution?.[star] ?? 0;
                    const pct = productReviews.total > 0 ? Math.round((cnt / productReviews.total) * 100) : 0;
                    return (
                      <div key={star} className="flex items-center gap-2 mb-1">
                        <span className="text-xs text-gray-500 w-3">{star}</span>
                        <div className="flex-1 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                          <div className="h-full bg-yellow-400 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs text-gray-600 w-7 text-right">{cnt}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="text-gray-500 text-sm mb-6 pb-5 border-b border-gray-800">Belum ada ulasan untuk produk ini.</p>
            )}

            <div className="space-y-3 mb-6">
              {(productReviews?.reviews ?? []).slice(0, 5).map((r: any) => (
                <div key={r.id} className="bg-dark-bg border border-gray-800 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="flex gap-0.5">
                      {Array(5).fill(0).map((_, i) => (
                        <svg key={i} className={`w-3 h-3 ${i < r.rating ? "text-yellow-400" : "text-gray-700"}`} fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                    <span className="text-xs text-white font-medium">{r.name || "Anonim"}</span>
                    <span className="text-xs text-gray-600 ml-auto">
                      {new Date(r.created_at).toLocaleDateString("id-ID")}
                    </span>
                  </div>
                  <p className="text-sm text-gray-400">{r.comment}</p>
                </div>
              ))}
            </div>

            {/* Form ulasan (hanya user login) */}
            {session ? (
              <form onSubmit={submitProductReview} className="bg-dark-bg border border-gray-800 rounded-xl p-4">
                <p className="text-sm text-white font-medium mb-2">Tulis Ulasan Anda</p>
                <div className="flex gap-1 mb-3">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button key={star} type="button" onClick={() => setReviewRating(star)} className="focus:outline-none">
                      <svg className={`w-7 h-7 ${star <= reviewRating ? "text-yellow-400" : "text-gray-700"} hover:scale-110 transition-transform`} fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    </button>
                  ))}
                </div>
                {reviewMsg.text && (
                  <div className={`text-xs p-2 rounded-lg mb-2 ${reviewMsg.type === "success" ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"}`}>
                    {reviewMsg.text}
                  </div>
                )}
                <textarea
                  rows={3}
                  value={reviewComment}
                  onChange={e => setReviewComment(e.target.value)}
                  placeholder="Bagikan pengalaman Anda dengan produk ini..."
                  className="w-full bg-dark-card border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm focus:border-primary focus:outline-none resize-none mb-3"
                />
                <button type="submit" disabled={reviewSubmitting}
                  className="bg-primary text-black font-bold px-6 py-2.5 rounded-xl text-sm hover:scale-105 transition-transform disabled:opacity-70">
                  {reviewSubmitting ? "Mengirim..." : "Kirim Ulasan"}
                </button>
              </form>
            ) : (
              <p className="text-xs text-gray-500">Silakan login untuk memberikan ulasan.</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}