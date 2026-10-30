<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class LeaderboardController extends Controller
{
    public function index()
    {
        $leaderboard = \App\Models\Order::selectRaw('orders.nomor_whatsapp, MAX(users.nama) as nama_user, SUM(orders.total_pembayaran) as total_spent, COUNT(orders.id) as total_orders')
            ->leftJoin('users', 'orders.user_id', '=', 'users.id')
            ->where('orders.status_pembelian', 'Sukses')
            ->whereNotNull('orders.nomor_whatsapp')
            ->groupBy('orders.nomor_whatsapp')
            ->orderByDesc('total_spent')
            ->limit(10)
            ->get()
            ->map(function ($item) {
                // Masking phone number for privacy
                $item->nomor_whatsapp = substr($item->nomor_whatsapp, 0, 4) . '****' . substr($item->nomor_whatsapp, -3);
                
                // Masking name
                if ($item->nama_user) {
                    $name = $item->nama_user;
                    if (strlen($name) > 2) {
                        $item->nama_user = substr($name, 0, 1) . str_repeat('*', strlen($name) - 2) . substr($name, -1);
                    } else {
                        $item->nama_user = $name . '***';
                    }
                } else {
                    $item->nama_user = 'Anonymous';
                }
                
                return $item;
            });

        return response()->json([
            'success' => true,
            'data' => $leaderboard
        ]);
    }
}
