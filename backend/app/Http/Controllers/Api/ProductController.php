<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::query()
            // Hanya tampilkan produk dengan status admin = Aktif/Normal
            ->whereIn('status', ['Normal', 'Aktif'])
            // DAN status supplier Digiflazz juga harus aktif
            ->where(function ($q) {
                $q->where('provider', '!=', 'Digiflazz')
                  ->orWhere('digiflazz_status', 'aktif');
            });
        
        if ($request->has('kategori')) {
            $query->where('kategori', $request->kategori);
        }

        if ($request->has('brand')) {
            $query->where('brand', $request->brand);
        }

        return response()->json([
            'status' => 'success',
            'data'   => $query->get(),
        ]);
    }
}
