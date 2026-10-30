'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';

interface Article {
    id: number;
    title: string;
    slug: string;
    content: string;
    image: string | null;
    created_at: string;
}

export default function ArtikelDetail() {
    const params = useParams();
    const router = useRouter();
    const { slug } = params;
    
    const [article, setArticle] = useState<Article | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchArticle = async () => {
            try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
                const res = await fetch(`${apiUrl}/articles/${slug}`);
                const data = await res.json();
                if (data.success) {
                    setArticle(data.data);
                } else {
                    setError('Artikel tidak ditemukan');
                }
            } catch (err) {
                setError('Gagal memuat artikel');
            } finally {
                setLoading(false);
            }
        };

        if (slug) fetchArticle();
    }, [slug]);

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    if (loading) {
        return <div className="container mx-auto px-4 py-20 text-center text-gray-400">Loading...</div>;
    }

    if (error || !article) {
        return (
            <div className="container mx-auto px-4 py-20 text-center">
                <h1 className="text-2xl text-red-500 mb-4">{error || 'Artikel tidak ditemukan'}</h1>
                <Link href="/artikel" className="text-primary hover:underline">
                    &larr; Kembali ke daftar artikel
                </Link>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-12 max-w-4xl">
            <Link href="/artikel" className="text-gray-400 hover:text-white flex items-center gap-2 mb-8 transition">
                <span>&larr;</span> Kembali
            </Link>

            <article className="bg-dark-card rounded-3xl overflow-hidden border border-gray-800 shadow-2xl">
                {article.image && (
                    <div className="w-full h-[400px] relative">
                        <Image 
                            src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:8000'}/storage/${article.image}`} 
                            alt={article.title} 
                            fill 
                            className="object-cover"
                            priority
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-dark-card to-transparent"></div>
                    </div>
                )}
                
                <div className="p-8 md:p-12 relative z-10 -mt-20">
                    {!article.image && <div className="mt-20"></div>}
                    <div className="text-primary font-semibold mb-3">
                        {formatDate(article.created_at)}
                    </div>
                    <h1 className="text-3xl md:text-5xl font-bold text-white mb-8 leading-tight">
                        {article.title}
                    </h1>
                    
                    <div 
                        className="prose prose-invert prose-primary max-w-none prose-lg
                                   prose-headings:text-white prose-a:text-primary 
                                   prose-img:rounded-xl prose-img:shadow-lg"
                        dangerouslySetInnerHTML={{ __html: article.content }}
                    />
                </div>
            </article>
        </div>
    );
}
