"use client";

import { useState, useEffect } from "react";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    tipe: "Individu",
    nama: "",
    whatsapp: "",
    deskripsi: "",
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{type: 'success'|'error', text: string} | null>(null);
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api"}/settings`)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') setSettings(data.data);
      })
      .catch(err => console.error("Failed to load settings", err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatusMessage(null);

    // Format phone to valid format
    let phone = formData.whatsapp.replace(/\D/g, '');
    if (phone.startsWith('0')) phone = phone.substring(1);
    const finalPhone = phone ? '62' + phone : '';

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";
      const res = await fetch(`${apiUrl}/contact/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          whatsapp: finalPhone
        })
      });

      const data = await res.json();

      if (res.ok && data.status === 'success') {
        setStatusMessage({ type: 'success', text: data.message || "Pesan Anda berhasil dikirim ke tim kami." });
        setFormData({
          tipe: "Individu",
          nama: "",
          whatsapp: "",
          deskripsi: "",
        });
      } else {
        setStatusMessage({ type: 'error', text: data.message || "Gagal mengirim pesan." });
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: "Koneksi terputus. Silakan coba lagi." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg text-white font-sans">
      <main className="container mx-auto px-4 py-12 md:py-16">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
          
          {/* Left Column: Contact Info */}
          <div className="space-y-8 animate-in fade-in slide-in-from-left-8 duration-500">
            <div>
              <h1 className="text-4xl md:text-5xl font-extrabold mb-4 bg-gradient-to-r from-primary to-blue-500 bg-clip-text text-transparent">Formulir Laporan / Permintaan</h1>
              <p className="text-gray-300 leading-relaxed text-lg">
                Mengalami masalah dengan waktu transaksi? Ingin memiliki bisnis permainan kredit? Silakan hubungi kami di bawah ini sesuai dengan kebutuhan Kamu!
              </p>
            </div>

            <div className="bg-dark-card rounded-2xl p-6 border border-gray-800 shadow-xl space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                  <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                </div>
                <div>
                  <p className="text-sm text-gray-400">Email Support</p>
                  {settings ? (
                    <a href={`mailto:${settings.email_toko}`} className="text-lg font-bold hover:text-primary transition-colors">{settings.email_toko}</a>
                  ) : (
                    <div className="h-6 bg-gray-700/50 rounded w-48 animate-pulse mt-1"></div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center shrink-0">
                  <svg className="w-6 h-6 text-green-500" fill="currentColor" viewBox="0 0 24 24"><path d="M12.031 21.172c-1.859 0-3.682-.486-5.276-1.408l-5.855 1.536 1.564-5.706c-1.011-1.637-1.543-3.525-1.543-5.462 0-5.597 4.557-10.155 10.155-10.155 2.664 0 5.167 1.037 7.049 2.919 1.882 1.882 2.919 4.385 2.919 7.049 0 5.598-4.556 10.155-10.155 10.155zm-5.276-2.585l.343.204c1.472.875 3.167 1.336 4.933 1.336 4.933 0 8.948-4.015 8.948-8.948 0-2.39-.931-4.636-2.62-6.326-1.689-1.69-3.935-2.622-6.326-2.622-4.932 0-8.947 4.015-8.947 8.948 0 1.766.46 3.461 1.335 4.932l.205.343-1.026 3.743 3.834-1.008zm7.551-5.111c-.266-.134-1.579-.78-1.824-.87-.245-.089-.423-.134-.6.134-.178.267-.69 .87-.846 1.049-.156.178-.312.2-.578.067-.267-.134-1.127-.416-2.146-1.321-.792-.705-1.327-1.576-1.483-1.844-.156-.267-.017-.411.116-.544.12-.12.267-.312.401-.468.133-.156.178-.267.267-.445.089-.178.044-.334-.022-.467-.067-.134-.6-.1.446-1.446-.822-.266-.192-.544-.192-.777 0l-.134-.023c-.222 0-.578.044-.889.378-.311.334-1.178 1.157-1.178 2.825 0 1.668 1.2 3.28 1.378 3.502.178.223 2.396 3.659 5.808 5.132.812.35 1.445.56 1.939.717.816.26 1.558.223 2.141.135.653-.099 2.002-.82 2.285-1.611.284-.792.284-1.47.2-1.613-.085-.143-.307-.232-.574-.365z"/></svg>
                </div>
                <div>
                  <p className="text-sm text-gray-400">WhatsApp Admin</p>
                  {settings ? (
                    <a href={`https://wa.me/62${settings.wa_admin?.startsWith('0') ? settings.wa_admin.substring(1) : settings.wa_admin}`} target="_blank" rel="noopener noreferrer" className="text-lg font-bold hover:text-green-500 transition-colors">
                      +62 {settings.wa_admin?.startsWith('0') ? settings.wa_admin.substring(1) : settings.wa_admin}
                    </a>
                  ) : (
                    <div className="h-6 bg-gray-700/50 rounded w-40 animate-pulse mt-1"></div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="bg-dark-card rounded-2xl p-6 md:p-8 border border-gray-800 shadow-2xl animate-in fade-in slide-in-from-right-8 duration-500">
            <h2 className="text-2xl font-bold mb-2">Formulir Laporan / Permintaan</h2>
            <p className="text-gray-400 text-sm mb-6 pb-6 border-b border-gray-800">
              Silahkan isi formulir di bawah ini untuk melaporkan masalah yang Kamu alami. Tim kami akan segera menindaklanjuti laporan Kamu.
            </p>

            {statusMessage && (
              <div className={`p-4 rounded-xl mb-6 flex items-start gap-3 ${statusMessage.type === 'success' ? 'bg-green-500/10 border border-green-500/30' : 'bg-red-500/10 border border-red-500/30'}`}>
                {statusMessage.type === 'success' ? (
                  <svg className="w-5 h-5 text-green-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                ) : (
                  <svg className="w-5 h-5 text-red-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                )}
                <p className={`text-sm ${statusMessage.type === 'success' ? 'text-green-300' : 'text-red-300'}`}>{statusMessage.text}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-gray-300 mb-3">Tipe Laporan</label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {['Individu', 'Bisnis (Reseller)', 'Lainnya'].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setFormData({...formData, tipe: type})}
                      className={`py-3 px-4 rounded-xl text-sm font-bold transition-all border ${
                        formData.tipe === type 
                        ? 'bg-primary/10 border-primary text-primary shadow-[0_0_15px_rgba(255,215,0,0.1)]' 
                        : 'bg-dark-bg border-gray-700 text-gray-400 hover:border-gray-500 hover:text-gray-300'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-300 mb-2">Nama Kamu</label>
                <input 
                  type="text" 
                  placeholder="Ketik nama Kamu" 
                  className="input input-bordered w-full bg-dark-bg text-white border-gray-700 focus:border-primary py-3 px-4 rounded-xl"
                  value={formData.nama}
                  onChange={(e) => setFormData({...formData, nama: e.target.value})}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-300 mb-2">Nomor WhatsApp</label>
                <div className="flex relative">
                  <span className="inline-flex items-center px-4 rounded-l-xl border border-r-0 border-gray-700 bg-gray-800 text-gray-400 font-bold">
                    +62
                  </span>
                  <input 
                    type="tel" 
                    placeholder="8960xxxx" 
                    className="input input-bordered w-full bg-dark-bg text-white border-gray-700 focus:border-primary py-3 px-4 rounded-l-none rounded-r-xl"
                    value={formData.whatsapp}
                    onChange={(e) => {
                      let val = e.target.value.replace(/\D/g, '');
                      setFormData({...formData, whatsapp: val});
                    }}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-300 mb-2">Deskripsi</label>
                <textarea 
                  placeholder="Tulis Pesan Kamu..." 
                  className="textarea textarea-bordered w-full bg-dark-bg text-white border-gray-700 focus:border-primary p-4 rounded-xl h-32 resize-none"
                  value={formData.deskripsi}
                  onChange={(e) => setFormData({...formData, deskripsi: e.target.value})}
                  required
                ></textarea>
              </div>

              <button 
                type="submit" 
                disabled={isSubmitting}
                className="btn w-full bg-gradient-to-r from-primary to-blue-600 hover:scale-[1.02] text-black border-none py-4 rounded-xl font-bold transition-all disabled:opacity-50"
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Mengirim...
                  </div>
                ) : (
                  "Kirim Pesan"
                )}
              </button>
            </form>
          </div>
          
        </div>
      </main>
    </div>
  );
}
