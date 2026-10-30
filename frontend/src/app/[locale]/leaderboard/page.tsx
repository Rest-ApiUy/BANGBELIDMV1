'use client';

import { useEffect, useState } from 'react';

interface LeaderboardEntry {
    nomor_whatsapp: string;
    nama_user: string;
    total_spent: string;
    total_orders: number;
}

export default function LeaderboardPage() {
    const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
                const res = await fetch(`${apiUrl}/leaderboard`);
                const data = await res.json();
                if (data.success) {
                    setLeaderboard(data.data);
                }
            } catch (err) {
                console.error('Failed to fetch leaderboard');
            } finally {
                setLoading(false);
            }
        };

        fetchLeaderboard();
    }, []);

    const formatCurrency = (amount: string) => {
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(Number(amount));
    };

    return (
        <div className="container mx-auto px-4 py-12">
            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold text-white mb-4">
                        Top Sultan
                    </h1>
                    <p className="text-gray-400 text-lg">Peringkat pembeli terbanyak bulan ini</p>
                </div>

                <div className="bg-dark-card rounded-2xl border border-gray-700 shadow-2xl overflow-hidden">
                    {loading ? (
                        <div className="p-12 text-center text-gray-400">Loading leaderboard...</div>
                    ) : (
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-dark-bg/50 text-gray-300 text-sm uppercase tracking-wider">
                                    <th className="p-4 font-semibold text-center w-24">Rank</th>
                                    <th className="p-4 font-semibold">User (WhatsApp)</th>
                                    <th className="p-4 font-semibold text-center">Total Order</th>
                                    <th className="p-4 font-semibold text-right">Total Spent</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-700">
                                {leaderboard.map((entry, index) => (
                                    <tr key={index} className="hover:bg-dark-bg/30 transition">
                                        <td className="p-4 text-center">
                                            {index === 0 && <span className="text-yellow-400 text-2xl">🥇</span>}
                                            {index === 1 && <span className="text-gray-400 text-2xl">🥈</span>}
                                            {index === 2 && <span className="text-amber-600 text-2xl">🥉</span>}
                                            {index > 2 && <span className="text-gray-500 font-bold">{index + 1}</span>}
                                        </td>
                                        <td className="p-4">
                                            <div className="text-white font-bold">{entry.nama_user}</div>
                                            <div className="text-gray-400 text-xs">{entry.nomor_whatsapp}</div>
                                        </td>
                                        <td className="p-4 text-gray-300 text-center font-mono">
                                            {entry.total_orders}
                                        </td>
                                        <td className="p-4 text-primary font-bold text-right">
                                            {formatCurrency(entry.total_spent)}
                                        </td>
                                    </tr>
                                ))}
                                {leaderboard.length === 0 && (
                                    <tr>
                                        <td colSpan={4} className="p-8 text-center text-gray-500">
                                            Belum ada data sultan
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}
