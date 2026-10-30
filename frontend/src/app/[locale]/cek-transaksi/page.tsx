'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function CekTransaksiPage() {
    const [invoice, setInvoice] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const router = useRouter();

    const handleCheck = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!invoice) {
            setError('Masukkan Nomor Invoice!');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
            const res = await fetch(`${apiUrl}/transactions/cek/${invoice}`);
            const data = await res.json();

            if (data.success) {
                router.push(`/invoice/${invoice}`);
            } else {
                setError(data.message || 'Invoice tidak ditemukan');
            }
        } catch (err) {
            setError('Terjadi kesalahan pada server');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mx-auto px-4 py-12">
            <div className="max-w-md mx-auto bg-dark-card rounded-2xl p-8 border border-gray-800 shadow-2xl">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-white mb-2">Lacak Pesanan</h1>
                    <p className="text-gray-400">Pantau status transaksi kamu dengan mudah</p>
                </div>

                <form onSubmit={handleCheck} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Nomor Invoice
                        </label>
                        <input
                            type="text"
                            value={invoice}
                            onChange={(e) => setInvoice(e.target.value)}
                            placeholder="Contoh: BJO2026..."
                            className="w-full bg-dark-bg text-white border border-gray-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary transition"
                        />
                        {error && (
                            <p className="text-red-500 text-sm mt-2">{error}</p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-gradient-to-r from-primary to-blue-600 text-black font-bold py-3 px-4 rounded-xl hover:scale-[1.02] transition-transform disabled:opacity-50"
                    >
                        {loading ? 'Mencari...' : 'Cek Sekarang'}
                    </button>
                </form>
            </div>
        </div>
    );
}
