"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatDistanceToNow } from 'date-fns';
import { id } from 'date-fns/locale';
import { useSession } from "next-auth/react";

interface Review {
  id: number;
  name: string;
  rating: number;
  comment: string;
  created_at: string;
}

export default function ReviewsPage() {
  const { data: session } = useSession();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const fetchReviews = () => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";
    fetch(`${apiUrl}/reviews`, { cache: 'no-store' })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setReviews(data.data);
        }
      })
      .catch(err => console.error("Failed to fetch reviews", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const maskName = (name: string) => {
    if (!name) return "Anonymous";
    if (name.length <= 3) return name[0] + "***";
    const start = name.substring(0, 2);
    const end = name.substring(name.length - 1);
    return `${start}***${end}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      alert("Silakan berikan rating (bintang) terlebih dahulu.");
      return;
    }
    
    setIsSubmitting(true);
    setSuccessMsg("");

    const submitName = session?.user?.name ? maskName(session.user.name) : "Anonymous";
    const submitEmail = session?.user?.email || null;

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";
    
    try {
      const res = await fetch(`${apiUrl}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: submitName, email: submitEmail, rating, comment })
      });
      const data = await res.json();
      
      if (data.status === 'success') {
        setSuccessMsg("Ulasan berhasil dikirim! Terima kasih atas masukan Anda.");
        setRating(0);
        setComment("");
        setShowForm(false);
        fetchReviews(); // Refresh list
      } else {
        alert("Gagal mengirim ulasan.");
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStars = (count: number) => {
    return Array(5).fill(0).map((_, i) => (
      <svg key={i} className={`w-5 h-5 ${i < count ? 'text-yellow-400 drop-shadow-[0_0_5px_rgba(250,204,21,0.8)]' : 'text-gray-600'}`} fill="currentColor" viewBox="0 0 20 20">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ));
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-2">Ulasan Pelanggan</h1>
          <p className="text-gray-400">Apa kata mereka tentang layanan BangBeliDM?</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-primary text-black font-bold px-6 py-3 rounded-xl shadow-[0_0_15px_rgba(252,213,53,0.3)] hover:scale-105 transition-transform"
        >
          {showForm ? 'Batal Menulis' : 'Tulis Ulasan'}
        </button>
      </div>

      {successMsg && (
        <div className="bg-green-500/10 border border-green-500/30 text-green-400 p-4 rounded-xl mb-8 font-medium animate-fade-in">
          {successMsg}
        </div>
      )}

      {showForm && (
        <div className="bg-dark-card border border-gray-700 p-6 md:p-8 rounded-2xl mb-12 animate-fade-in shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-blue-600"></div>
          <h2 className="text-xl font-bold text-white mb-2">Tulis Ulasan Anda</h2>
          <p className="text-sm text-gray-400 mb-6">Mempublikasikan secara publik sebagai: <span className="text-primary font-bold">{session?.user?.name ? maskName(session.user.name) : "Anonymous"}</span></p>
          <form onSubmit={handleSubmit} className="space-y-5">
            
            <div>
              <label className="block text-sm text-gray-400 mb-2">Rating (1-5) <span className="text-red-500">*</span></label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button 
                    key={star} 
                    type="button" 
                    onClick={() => setRating(star)}
                    className="focus:outline-none"
                  >
                    <svg className={`w-8 h-8 transition-transform hover:scale-110 ${star <= rating ? 'text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.6)]' : 'text-gray-700 hover:text-gray-500'}`} fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Komentar</label>
              <textarea 
                value={comment} 
                onChange={(e) => setComment(e.target.value)} 
                required 
                rows={4}
                className="w-full bg-dark-bg border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-primary focus:outline-none transition-colors resize-none"
                placeholder="Bagikan pengalaman Anda..."
              ></textarea>
            </div>

            <button 
              type="submit" 
              disabled={isSubmitting || rating === 0}
              className="w-full md:w-auto bg-primary text-black font-bold px-8 py-3.5 rounded-xl hover:scale-[1.02] transition-transform disabled:opacity-70 flex justify-center"
            >
              {isSubmitting ? 'Mengirim...' : 'Kirim Ulasan'}
            </button>
          </form>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-20 bg-dark-card rounded-2xl border border-gray-800">
          <svg className="w-16 h-16 text-gray-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path></svg>
          <h3 className="text-xl font-bold text-gray-300 mb-2">Belum Ada Ulasan</h3>
          <p className="text-gray-500">Jadilah yang pertama memberikan ulasan untuk kami!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reviews.map((review) => (
            <div key={review.id} className="bg-dark-card border border-gray-800 p-6 rounded-2xl hover:border-gray-600 transition-colors shadow-lg hover:shadow-[0_0_20px_rgba(252,213,53,0.05)]">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-black font-bold shadow-md">
                    {review.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-white truncate max-w-[120px] sm:max-w-[150px]">{review.name}</h3>
                    <p className="text-xs text-gray-500">
                      {formatDistanceToNow(new Date(review.created_at), { addSuffix: true, locale: id })}
                    </p>
                  </div>
                </div>
                <div className="flex bg-black/30 px-2 py-1 rounded-lg">
                  {renderStars(review.rating)}
                </div>
              </div>
              <p className="text-gray-300 text-sm leading-relaxed italic border-l-2 border-primary/30 pl-3">
                "{review.comment}"
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
