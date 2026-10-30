'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

interface Article {
    id: number;
    title: string;
    slug: string;
    content: string;
    image: string | null;
    created_at: string;
}

export default function ArtikelPage() {
    const [articles, setArticles] = useState<Article[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchArticles = async () => {
            try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
                const res = await fetch(`${apiUrl}/articles`);
                const data = await res.json();
                if (data.success) {
                    setArticles(data.data.data); // data.data is the paginated response
                }
            } catch (err) {
                console.error('Failed to fetch articles');
            } finally {
                setLoading(false);
            }
        };

        fetchArticles();
    }, []);

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    return (
        <div className="container mx-auto px-4 py-12">
            <div className="text-center mb-12">
                <h1 className="text-4xl font-bold text-white mb-4">Berita & Promo</h1>
                <p className="text-gray-400 text-lg">Dapatkan info event dan promo terbaru dari BangBeliDM</p>
            </div>

            {loading ? (
                <div className="text-center text-gray-400">Loading articles...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {articles.map((article) => (
                        <Link href={`/artikel/${article.slug}`} key={article.id} className="group cursor-pointer">
                            <div className="bg-dark-card rounded-2xl border border-gray-800 overflow-hidden hover:border-primary transition shadow-lg h-full flex flex-col">
                                <div className="h-48 w-full bg-dark-bg relative overflow-hidden">
                                    {article.image ? (
                                        <Image src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:8000'}/storage/${article.image}`} alt={article.title} fill className="object-cover group-hover:scale-105 transition duration-300" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-600">
                                            <span>No Image</span>
                                        </div>
                                    )}
                                </div>
                                <div className="p-6 flex-grow flex flex-col justify-between">
                                    <div>
                                        <div className="text-xs text-primary mb-2 font-medium">{formatDate(article.created_at)}</div>
                                        <h2 className="text-xl font-bold text-white mb-3 group-hover:text-primary transition line-clamp-2">
                                            {article.title}
                                        </h2>
                                        <p className="text-gray-400 text-sm line-clamp-3">
                                            {article.content.replace(/<[^>]*>?/gm, '')}
                                        </p>
                                    </div>
                                    <div className="mt-4 text-primary font-semibold text-sm group-hover:underline">
                                        Baca Selengkapnya &rarr;
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
            
            {!loading && articles.length === 0 && (
                <div className="text-center py-20 bg-dark-card rounded-2xl border border-gray-800">
                    <p className="text-gray-500">Belum ada artikel saat ini.</p>
                </div>
            )}
        </div>
    );
}
