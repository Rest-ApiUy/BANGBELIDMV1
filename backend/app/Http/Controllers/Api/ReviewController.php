<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Review;
use App\Models\Product;
use App\Models\Order;

class ReviewController extends Controller
{
    /**
     * Ambil semua ulasan umum (tanpa product_id) — halaman /reviews publik
     */
    public function index()
    {
        $reviews = Review::whereNull('product_id')
            ->where('status', 'published')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'status' => 'success',
            'data'   => $reviews
        ]);
    }

    /**
     * Kirim ulasan umum (tanpa produk) — form publik
     */
    public function store(Request $request)
    {
        $request->validate([
            'name'    => 'required|string|max:255',
            'email'   => 'nullable|email|max:255',
            'rating'  => 'required|integer|min:1|max:5',
            'comment' => 'required|string',
        ]);

        $review = Review::create([
            'name'    => $request->name,
            'email'   => $request->email,
            'rating'  => $request->rating,
            'comment' => $request->comment,
            'status'  => 'published',
        ]);

        return response()->json([
            'status'  => 'success',
            'message' => 'Ulasan berhasil ditambahkan.',
            'data'    => $review
        ]);
    }

    // =============================================
    // FASE 5: Ulasan per Produk
    // =============================================

    /**
     * GET /api/products/{id}/reviews
     */
    public function productReviews(int $productId)
    {
        $product = Product::findOrFail($productId);

        $reviews = Review::where('product_id', $productId)
            ->where('status', 'published')
            ->orderBy('created_at', 'desc')
            ->get();

        $distribution = [];
        for ($i = 5; $i >= 1; $i--) {
            $distribution[$i] = $reviews->where('rating', $i)->count();
        }

        return response()->json([
            'status' => 'success',
            'data'   => [
                'avg_rating'   => round($reviews->avg('rating') ?? 0, 1),
                'total'        => $reviews->count(),
                'distribution' => $distribution,
                'reviews'      => $reviews,
            ]
        ]);
    }

    /**
     * POST /api/products/{id}/reviews — harus login & pernah beli produk (Sukses)
     */
    public function storeProductReview(Request $request, int $productId)
    {
        $user    = $request->user();
        $product = Product::findOrFail($productId);

        $request->validate([
            'rating'   => 'required|integer|min:1|max:5',
            'comment'  => 'required|string|max:1000',
            'order_id' => 'nullable|string',
        ]);

        $hasPurchased = Order::where('user_id', $user->id)
            ->where('kode_produk', $product->kode_produk)
            ->where('status_pembelian', 'Sukses')
            ->exists();

        if (!$hasPurchased) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Anda hanya bisa mengulas produk yang pernah dibeli dan statusnya Sukses.',
            ], 403);
        }

        if (Review::where('user_id', $user->id)->where('product_id', $productId)->exists()) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Anda sudah pernah mengulas produk ini.',
            ], 400);
        }

        $review = Review::create([
            'product_id' => $productId,
            'user_id'    => $user->id,
            'order_id'   => $request->order_id,
            'name'       => $user->nama ?? $user->username,
            'email'      => $user->email,
            'rating'     => $request->rating,
            'comment'    => $request->comment,
            'status'     => 'published',
        ]);

        return response()->json([
            'status'  => 'success',
            'message' => 'Ulasan berhasil dikirim.',
            'data'    => $review,
        ], 201);
    }
}
