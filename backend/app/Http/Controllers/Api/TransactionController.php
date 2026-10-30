<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class TransactionController extends Controller
{
    public function check($invoice)
    {
        $order = \App\Models\Order::where('order_id', $invoice)->first();

        if (!$order) {
            return response()->json([
                'success' => false,
                'message' => 'Transaksi tidak ditemukan'
            ], 404);
        }

        if ($order->status_pembayaran === 'Unpaid' && $order->batas_pembayaran && \Carbon\Carbon::parse($order->batas_pembayaran)->isPast()) {
            $order->status_pembayaran = 'Expired';
            $order->status_pembelian = 'Gagal';
            $order->save();
        }

        return response()->json([
            'success' => true,
            'data' => $order
        ]);
    }
}
