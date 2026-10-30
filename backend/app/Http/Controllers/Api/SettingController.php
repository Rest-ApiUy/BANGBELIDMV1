<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Setting;

class SettingController extends Controller
{
    public function index()
    {
        $settings = Setting::pluck('value', 'key')->toArray();

        // Format image URLs
        $imageFields = ['logo_toko', 'favicon_toko', 'banner_toko', 'announcement_image'];
        foreach ($imageFields as $field) {
            if (isset($settings[$field]) && $settings[$field]) {
                if (!str_starts_with($settings[$field], 'http')) {
                    $settings[$field] = asset('storage/' . $settings[$field]);
                }
            }
        }

        return response()->json([
            'status' => 'success',
            'data' => $settings
        ]);
    }
}
