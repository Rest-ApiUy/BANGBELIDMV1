"use client";

import { useState, useEffect } from "react";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

/**
 * Sanitasi callbackUrl sebelum dipakai redirect.
 * - Path relatif ("/...") selalu aman.
 * - URL absolut hanya diizinkan untuk keluarga bangbelidm.com / localhost.
 * Mencegah open-redirect ke situs asing via ?callbackUrl=.
 */
function safeCallbackUrl(cb: string | null): string {
  if (!cb || !cb.trim()) return "/";
  const raw = cb.trim();
  if (raw.startsWith("/") && !raw.startsWith("//")) return raw;
  try {
    const u = new URL(raw);
    const h = u.hostname.toLowerCase();
    const self = typeof window !== "undefined" ? window.location.hostname.toLowerCase() : "";
    const allowed =
      h === self ||
      h === "bangbelidm.com" || h.endsWith(".bangbelidm.com") ||
      h === "localhost" || h.endsWith(".localhost") || h === "127.0.0.1";
    return allowed ? raw : "/";
  } catch {
    return "/";
  }
}

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [logo, setLogo] = useState("");
  const [isFetchingLogo, setIsFetchingLogo] = useState(true);
  const router = useRouter();
  const { status } = useSession();
  
  useEffect(() => {
    if (status === "authenticated") {
      // Kalau datang dari joki (callbackUrl), kembali ke sana setelah login
      const cb = new URLSearchParams(window.location.search).get('callbackUrl');
      router.replace(safeCallbackUrl(cb === "/" ? null : cb));
    }
  }, [status, router]);
  
  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'}/settings`)
      .then(res => res.json())
      .then(data => {
        if(data?.data?.logo_toko) setLogo(data.data.logo_toko);
      })
      .catch(e => console.error(e))
      .finally(() => setIsFetchingLogo(false));
  }, []);

  // BUG FIX #3: Bungkus dalam try/catch/finally agar loading state selalu direset
  // Sebelumnya: jika signIn() melempar exception, tombol stuck "Memproses..." selamanya
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    
    try {
      const res = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (res?.error) {
        setError("Email atau Password salah!");
      } else if (res?.ok) {
        // Hormati callbackUrl jika ada (misal dari /joki/.../profil yang redirect ke login)
        const urlParams = new URLSearchParams(window.location.search);
        const cb = urlParams.get('callbackUrl');
        window.location.href = safeCallbackUrl(cb);
      } else {
        setError("Terjadi kesalahan. Silakan coba lagi.");
      }
    } catch (err) {
      setError("Terjadi kesalahan jaringan. Silakan periksa koneksi Anda.");
    } finally {
      // Selalu reset loading state apapun yang terjadi
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center mb-6">
          <Link href="/">
            {isFetchingLogo ? (
              <div className="w-12 h-12 bg-transparent animate-pulse rounded" />
            ) : logo ? (
              <img src={logo} alt="Logo Store" className="h-12 object-contain" />
            ) : (
              <div className="w-12 h-12 bg-primary rounded flex items-center justify-center font-bold italic text-black text-2xl">B</div>
            )}
          </Link>
        </div>
        <h2 className="text-center text-3xl font-extrabold text-white">
          Masuk ke Akun Anda
        </h2>
        <p className="mt-2 text-center text-sm text-gray-400">
          Belum punya akun?{' '}
          <Link href="/register" className="font-medium text-primary hover:text-cyan-400">
            Daftar sekarang
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-dark-card py-8 px-4 shadow-2xl sm:rounded-2xl sm:px-10 border border-gray-800">
          <form className="space-y-6" onSubmit={handleLogin}>
            {error && (
              <div className="bg-red-500/10 border border-red-500 text-red-500 p-3 rounded-lg text-sm text-center">
                {error}
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium text-gray-300">
                Alamat Email
              </label>
              <div className="mt-1">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="appearance-none block w-full px-3 py-3 border border-gray-700 bg-dark-card text-white rounded-lg placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm"
                  placeholder="email@contoh.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300">
                Password
              </label>
              <div className="mt-1">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none block w-full px-3 py-3 border border-gray-700 bg-dark-card text-white rounded-lg placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 bg-dark-card border-gray-700 rounded text-primary focus:ring-primary"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-400">
                  Ingat saya
                </label>
              </div>

              <div className="text-sm">
                <Link href="/forgot-password" className="font-medium text-primary hover:text-cyan-400">
                  Lupa password?
                </Link>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-black bg-gradient-to-r from-primary to-blue-600 hover:scale-[1.02] transition-transform focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a1c1e] focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Memproses..." : "Masuk"}
              </button>
            </div>
          </form>
          
        </div>
      </div>
    </div>
  );
}