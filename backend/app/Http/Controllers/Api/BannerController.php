<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Banner;

class BannerController extends Controller
{
    public function index()
    {
        $banners = Banner::where('is_active', true)
            ->orderBy('sort_order', 'asc')
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($banner) {
                if ($banner->image && !str_starts_with($banner->image, 'http')) {
                    $banner->image = asset('storage/' . $banner->image);
                }
                return $banner;
            });

        return response()->json([
            'status' => 'success',
            'data' => $banners
        ]);
    }
}
