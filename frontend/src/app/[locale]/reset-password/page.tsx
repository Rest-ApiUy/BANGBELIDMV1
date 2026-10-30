"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  // Prefill email and token from query params
  useEffect(() => {
    const e = searchParams.get("email");
    const t = searchParams.get("token");
    if (e) setEmail(e);
    if (t) setToken(t);
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    if (password !== passwordConfirm) {
      setError("Konfirmasi password tidak cocok.");
      setLoading(false);
      return;
    }

    if (password.length < 8) {
      setError("Password minimal 8 karakter.");
      setLoading(false);
      return;
    }

    if (!token) {
      setError("Token reset tidak valid. Silakan minta tautan reset baru.");
      setLoading(false);
      return;
    }

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";
      const res = await fetch(`${apiUrl}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ email, token, password, password_confirmation: passwordConfirm }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || data.errors ? Object.values(data.errors).flat().join(", ") : "Terjadi kesalahan. Silakan coba lagi.");
        return;
      }

      setSuccess(data.status || "Password berhasil direset. Silakan login dengan password baru.");
      
      // Redirect ke login setelah 3 detik
      setTimeout(() => {
        router.push("/login");
      }, 3000);
    } catch (err) {
      setError("Terjadi kesalahan jaringan. Silakan periksa koneksi Anda.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center mb-6">
          <Link href="/">
            <div className="w-12 h-12 bg-primary rounded flex items-center justify-center font-bold italic text-black text-2xl">B</div>
          </Link>
        </div>
        <h2 className="text-center text-3xl font-extrabold text-white">
          Reset Password
        </h2>
        <p className="mt-2 text-center text-sm text-gray-400">
          Masukkan password baru Anda. Token dan email akun terisi otomatis dari tautan reset.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-dark-card py-8 px-4 shadow-2xl sm:rounded-2xl sm:px-10 border border-gray-800">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-500/10 border border-red-500 text-red-500 p-3 rounded-lg text-sm text-center">
                {error}
              </div>
            )}
            {success && (
              <div className="bg-green-500/10 border border-green-500 text-green-500 p-3 rounded-lg text-sm text-center">
                {success}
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
                  disabled={loading}
                  readOnly
                />
              </div>
            </div>

            {/* Hidden token field */}
            <input type="hidden" name="token" value={token} />

            <div>
              <label className="block text-sm font-medium text-gray-300">
                Password Baru
              </label>
              <div className="mt-1">
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none block w-full px-3 py-3 border border-gray-700 bg-dark-card text-white rounded-lg placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm"
                  placeholder="Minimal 8 karakter"
                  disabled={loading}
                  autoComplete="new-password"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300">
                Konfirmasi Password Baru
              </label>
              <div className="mt-1">
                <input
                  type="password"
                  required
                  value={passwordConfirm}
                  onChange={(e) => setPasswordConfirm(e.target.value)}
                  className="appearance-none block w-full px-3 py-3 border border-gray-700 bg-dark-card text-white rounded-lg placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm"
                  placeholder="Ulangi password baru"
                  disabled={loading}
                  autoComplete="new-password"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-black bg-gradient-to-r from-primary to-blue-600 hover:scale-[1.02] transition-transform focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a1c1e] focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Memproses..." : "Reset Password"}
              </button>
            </div>

            <p className="text-center text-sm text-gray-400">
              Kembali ke{" "}
              <Link href={`/login${searchParams.get('callbackUrl') ? `?callbackUrl=${encodeURIComponent(searchParams.get('callbackUrl') || '')}` : ''}`} className="font-medium text-primary hover:text-cyan-400">
                Login
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}