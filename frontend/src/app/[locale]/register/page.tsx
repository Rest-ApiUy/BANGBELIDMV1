"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn, useSession } from "next-auth/react";

export default function RegisterPage() {
  const [nama, setNama] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [logo, setLogo] = useState("");
  const [isFetchingLogo, setIsFetchingLogo] = useState(true);
  const router = useRouter();
  const { status } = useSession();

  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/");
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

  // BUG FIX #4: Tambahkan validasi client-side + perbaiki parsing error response yang robust
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validasi client-side sebelum kirim request
    if (password.length < 6) {
      setError("Password minimal 6 karakter.");
      return;
    }
    if (whatsapp && !/^[0-9+\-\s()]{8,20}$/.test(whatsapp)) {
      setError("Format nomor WhatsApp tidak valid.");
      return;
    }

    setLoading(true);
    
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";
      const res = await fetch(`${apiUrl}/auth/register`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({ nama, username, email, password, whatsapp })
      });
      
      const data = await res.json();
      
      if (!res.ok || data.status !== 'success') {
        // BUG FIX #4: Parsing error response yang robust — handle semua format Laravel validation error
        let errorMessage = data.message || "Gagal mendaftar, email atau username mungkin sudah dipakai.";
        
        if (data.errors && typeof data.errors === 'object') {
          // Laravel biasanya: { field: ["message1", "message2"] } atau { field: "message" }
          const firstFieldErrors = Object.values(data.errors)[0];
          if (Array.isArray(firstFieldErrors) && firstFieldErrors.length > 0) {
            errorMessage = String(firstFieldErrors[0]);
          } else if (typeof firstFieldErrors === 'string') {
            errorMessage = firstFieldErrors;
          }
        }
        
        setError(errorMessage);
        return;
      }

      // Jika sukses, auto login menggunakan next-auth
      const loginRes = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (loginRes?.error) {
        // Daftar berhasil tapi auto-login gagal — arahkan ke halaman login manual
        setError("Berhasil daftar! Silakan login dengan akun baru Anda.");
        setTimeout(() => {
          router.push("/login");
        }, 2000);
      } else {
        window.location.href = "/";
      }
      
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
          Buat Akun Baru
        </h2>
        <p className="mt-2 text-center text-sm text-gray-400">
          Sudah punya akun?{' '}
          <Link href="/login" className="font-medium text-primary hover:text-cyan-400">
            Masuk di sini
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-dark-card py-8 px-4 shadow-2xl sm:rounded-2xl sm:px-10 border border-gray-800">
          <form className="space-y-4" onSubmit={handleRegister}>
            {error && (
              <div className={`border p-3 rounded-lg text-sm text-center ${
                error.startsWith("Berhasil") 
                  ? "bg-green-500/10 border-green-500 text-green-400" 
                  : "bg-red-500/10 border-red-500 text-red-500"
              }`}>
                {error}
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium text-gray-300">
                Nama Lengkap
              </label>
              <div className="mt-1">
                <input
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="appearance-none block w-full px-3 py-3 border border-gray-700 bg-dark-card text-white rounded-lg placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm"
                  placeholder="John Doe"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300">
                Username
              </label>
              <div className="mt-1">
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="appearance-none block w-full px-3 py-3 border border-gray-700 bg-dark-card text-white rounded-lg placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm"
                  placeholder="johndoe123"
                />
              </div>
            </div>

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
                Nomor WhatsApp
              </label>
              <div className="mt-1">
                <input
                  type="text"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="appearance-none block w-full px-3 py-3 border border-gray-700 bg-dark-card text-white rounded-lg placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm"
                  placeholder="0812xxxx"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300">
                Password
                <span className="text-gray-500 font-normal ml-1">(min. 6 karakter)</span>
              </label>
              <div className="mt-1">
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none block w-full px-3 py-3 border border-gray-700 bg-dark-card text-white rounded-lg placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-black bg-gradient-to-r from-primary to-blue-600 hover:scale-[1.02] transition-transform focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a1c1e] focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Memproses..." : "Daftar Akun"}
              </button>
            </div>
          </form>
          
        </div>
      </div>
    </div>
  );
}
