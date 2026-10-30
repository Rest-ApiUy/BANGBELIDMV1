<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Voucher;
use Illuminate\Http\Request;

class VoucherController extends Controller
{
    public function check(Request $request)
    {
        $request->validate([
            'kode' => 'required|string',
        ]);

        $voucher = Voucher::where('kode', $request->kode)->first();

        if (!$voucher) {
            return response()->json([
                'status' => 'error',
                'message' => 'Kode voucher tidak ditemukan.'
            ], 404);
        }

        if ($voucher->status !== 'Aktif') {
            return response()->json([
                'status' => 'error',
                'message' => 'Voucher sudah tidak aktif.'
            ], 400);
        }

        if ($voucher->kuota <= 0) {
            return response()->json([
                'status' => 'error',
                'message' => 'Kuota voucher sudah habis.'
            ], 400);
        }

        return response()->json([
            'status' => 'success',
            'data' => [
                'kode' => $voucher->kode,
                'persen_diskon' => $voucher->persen_diskon,
            ]
        ]);
    }
}
