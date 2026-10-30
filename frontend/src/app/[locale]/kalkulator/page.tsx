'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

export default function KalkulatorPage() {
    const [activeTab, setActiveTab] = useState<'winrate' | 'magicwheel' | 'zodiac'>('winrate');

    // Winrate State
    const [totalMatch, setTotalMatch] = useState('');
    const [currentWr, setCurrentWr] = useState('');
    const [targetWr, setTargetWr] = useState('');
    const [wrResult, setWrResult] = useState<number | null>(null);

    // Magic Wheel State
    const [magicWheelPoint, setMagicWheelPoint] = useState('');
    const [magicWheelResult, setMagicWheelResult] = useState<number | null>(null);

    // Zodiac State
    const [zodiacPoint, setZodiacPoint] = useState('');
    const [zodiacResult, setZodiacResult] = useState<number | null>(null);

    const calculateWinrate = (e: React.FormEvent) => {
        e.preventDefault();
        const tMatch = parseFloat(totalMatch);
        const cWr = parseFloat(currentWr);
        const tWr = parseFloat(targetWr);

        if (tMatch && cWr && tWr) {
            const currentWin = (tMatch * cWr) / 100;
            const requiredMatches = (tMatch * tWr - currentWin * 100) / (100 - tWr);
            setWrResult(Math.ceil(requiredMatches));
        }
    };

    const getMagicWheelDiamonds = (points: string) => {
        const sisa = 200 - parseInt(points || '0');
        if (sisa <= 0) return 0;
        return Math.floor(sisa / 5) * 270 + (sisa % 5) * 60;
    };

    const getZodiacDiamonds = (points: string) => {
        const sisa = 100 - parseInt(points || '0');
        if (sisa <= 0) return 0;
        return sisa * 17; // Based on 1700 max
    };

    const handleMagicWheelSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const point = parseInt(magicWheelPoint);
        if (!isNaN(point) && point >= 0 && point <= 199) {
            const remaining = 200 - point;
            const maxDiamonds = remaining * 60; // Assuming 60 diamonds per spin max
            setMagicWheelResult(maxDiamonds);
        } else {
            setMagicWheelResult(0);
        }
    };

    const handleZodiacSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const point = parseInt(zodiacPoint);
        if (!isNaN(point) && point >= 0 && point <= 99) {
            const remaining = 100 - point;
            const maxDiamonds = remaining * 20; // Assuming 20 diamonds per spin max
            setZodiacResult(maxDiamonds);
        } else {
            setZodiacResult(0);
        }
    };

    return (
        <div className="container mx-auto px-4 py-16 mt-12 mb-20">
            <div className="max-w-2xl mx-auto">
                <div className="flex flex-col items-center mb-8">
                    <div className="w-32 h-32 relative mb-6">
                        <img src="/btoken.png" alt="Logo" className="w-full h-full object-contain drop-shadow-[0_0_15px_rgba(6,182,212,0.5)]" />
                    </div>
                    
                    <h1 className="text-3xl md:text-4xl font-bold text-white mb-4 text-center">
                        {activeTab === 'winrate' && 'Kalkulator Win Rate'}
                        {activeTab === 'magicwheel' && 'Kalkulator Magic Wheel'}
                        {activeTab === 'zodiac' && 'Kalkulator Zodiac'}
                    </h1>
                    
                    <p className="text-gray-400 text-center text-sm md:text-base leading-relaxed max-w-md mx-auto">
                        {activeTab === 'winrate' && 'Digunakan untuk menghitung total jumlah pertandingan yang harus diambil untuk mencapai target tingkat kemenangan yang diinginkan.'}
                        {activeTab === 'magicwheel' && 'Digunakan untuk mengetahui jumlah maksimal Diamond yang dibutuhkan untuk mendapatkan Skin Legend.'}
                        {activeTab === 'zodiac' && 'Digunakan untuk mengetahui jumlah maksimal Diamond yang dibutuhkan untuk mendapatkan Skin Zodiac.'}
                    </p>
                </div>

                <div className="flex justify-center gap-2 mb-10 max-w-md mx-auto bg-dark-card p-1.5 rounded-2xl border border-gray-800/50">
                    <button 
                        onClick={() => setActiveTab('winrate')}
                        className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all duration-300 ${activeTab === 'winrate' ? 'bg-primary text-black shadow-lg shadow-primary/20' : 'text-gray-400 hover:text-white hover:bg-gray-800/50'}`}
                    >
                        Win Rate
                    </button>
                    <button 
                        onClick={() => setActiveTab('magicwheel')} 
                        className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all duration-300 ${activeTab === 'magicwheel' ? 'bg-primary text-black shadow-lg shadow-primary/20' : 'text-gray-400 hover:text-white hover:bg-gray-800/50'}`}
                    >
                        Magic Wheel
                    </button>
                    <button 
                        onClick={() => setActiveTab('zodiac')} 
                        className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all duration-300 ${activeTab === 'zodiac' ? 'bg-primary text-black shadow-lg shadow-primary/20' : 'text-gray-400 hover:text-white hover:bg-gray-800/50'}`}
                    >
                        Zodiac
                    </button>
                </div>

                <div className="w-full max-w-md mx-auto">
                    {/* WIN RATE CALCULATOR */}
                    {activeTab === 'winrate' && (
                        <div>
                            <form onSubmit={calculateWinrate} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Total Pertandingan Kamu Saat Ini</label>
                                    <input type="number" value={totalMatch} onChange={(e) => setTotalMatch(e.target.value)} className="w-full bg-[#27272a] border-none rounded-xl px-5 py-4 text-white focus:ring-2 focus:ring-primary focus:outline-none transition-all placeholder-gray-500" placeholder="Contoh: 223" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Total Win Rate Kamu Saat Ini</label>
                                    <input type="number" step="0.1" value={currentWr} onChange={(e) => setCurrentWr(e.target.value)} className="w-full bg-[#27272a] border-none rounded-xl px-5 py-4 text-white focus:ring-2 focus:ring-primary focus:outline-none transition-all placeholder-gray-500" placeholder="Contoh: 54" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Win Rate Total yang Kamu Inginkan</label>
                                    <input type="number" step="0.1" value={targetWr} onChange={(e) => setTargetWr(e.target.value)} className="w-full bg-[#27272a] border-none rounded-xl px-5 py-4 text-white focus:ring-2 focus:ring-primary focus:outline-none transition-all placeholder-gray-500" placeholder="Contoh: 70" required />
                                </div>
                                <div className="grid grid-cols-2 gap-4 pt-4">
                                    <button type="submit" className="w-full bg-primary text-black font-bold py-3.5 rounded-xl hover:scale-[1.02] transition-transform flex items-center justify-center gap-2">
                                        Hitung
                                    </button>
                                    <Link href="/" className="w-full bg-primary text-black font-bold py-3.5 rounded-xl hover:scale-[1.02] transition-transform flex items-center justify-center gap-2">
                                        Pesan Joki
                                    </Link>
                                </div>
                            </form>
                            
                            {wrResult !== null && (
                                <div className="mt-8 bg-primary/10 border border-primary/30 text-primary font-medium p-5 rounded-xl text-center shadow-lg shadow-primary/5 animate-fade-in">
                                    {wrResult > 0 
                                        ? `Kamu membutuhkan sekitar ${wrResult} kemenangan beruntun tanpa kalah untuk mencapai Win Rate ${targetWr}%.`
                                        : 'Win Rate target sudah tercapai atau lebih kecil dari Win Rate saat ini.'}
                                </div>
                            )}
                        </div>
                    )}

                    {/* MAGIC WHEEL CALCULATOR */}
                    {activeTab === 'magicwheel' && (
                        <div className="pt-4">
                            <label className="block text-sm font-semibold text-gray-300 mb-6 text-center">Geser sesuai dengan Titik Magic Wheel Kamu</label>
                            
                            <input 
                                type="range" 
                                min="0" 
                                max="199" 
                                value={magicWheelPoint || '0'} 
                                onChange={(e) => setMagicWheelPoint(e.target.value)} 
                                className="w-full h-4 bg-gray-600 rounded-full appearance-none cursor-pointer mb-8 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-9 [&::-webkit-slider-thumb]:h-9 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:shadow-[0_0_20px_#06b6d4,0_0_40px_#06b6d4] [&::-moz-range-thumb]:w-9 [&::-moz-range-thumb]:h-9 [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:border-4 [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:shadow-[0_0_20px_#06b6d4,0_0_40px_#06b6d4] hover:bg-gray-500 transition-colors" 
                            />
                            
                            <div className="flex justify-between items-center text-sm md:text-base font-bold mb-8">
                                <div className="text-white">Poin Bintang Kamu <span className="text-primary">{magicWheelPoint || '0'}</span></div>
                                <div className="text-white">Membutuhkan Maksimal <span className="text-primary">{getMagicWheelDiamonds(magicWheelPoint)}</span> Diamond</div>
                            </div>
                            
                            <Link href="/" className="w-full bg-primary text-black font-bold py-4 rounded-xl hover:scale-[1.02] transition-transform flex items-center justify-center gap-2">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                                Top Up Diamond Sekarang!
                            </Link>
                        </div>
                    )}

                    {/* ZODIAC CALCULATOR */}
                    {activeTab === 'zodiac' && (
                        <div className="pt-4">
                            <label className="block text-sm font-semibold text-gray-300 mb-6 text-center">Geser sesuai dengan Titik Zodiac Kamu</label>
                            
                            <input 
                                type="range" 
                                min="0" 
                                max="99" 
                                value={zodiacPoint || '0'} 
                                onChange={(e) => setZodiacPoint(e.target.value)} 
                                className="w-full h-4 bg-gray-600 rounded-full appearance-none cursor-pointer mb-8 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-9 [&::-webkit-slider-thumb]:h-9 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:shadow-[0_0_20px_#06b6d4,0_0_40px_#06b6d4] [&::-moz-range-thumb]:w-9 [&::-moz-range-thumb]:h-9 [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:border-4 [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:shadow-[0_0_20px_#06b6d4,0_0_40px_#06b6d4] hover:bg-gray-500 transition-colors" 
                            />
                            
                            <div className="flex justify-between items-center text-sm md:text-base font-bold mb-8">
                                <div className="text-white">Poin Bintang Kamu <span className="text-primary">{zodiacPoint || '0'}</span></div>
                                <div className="text-white">Membutuhkan Maksimal <span className="text-primary">{getZodiacDiamonds(zodiacPoint)}</span> Diamond</div>
                            </div>
                            
                            <Link href="/" className="w-full bg-primary text-black font-bold py-4 rounded-xl hover:scale-[1.02] transition-transform flex items-center justify-center gap-2">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                                Top Up Diamond Sekarang!
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
