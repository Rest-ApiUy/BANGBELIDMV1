<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Product;
use App\Models\Order;
use App\Services\TripayService;
use App\Models\User;

class CheckoutController extends Controller
{
    public static function resolveCustomerEmail(?User $user, ?string $submittedEmail): ?string
    {
        return $user?->email ?? $submittedEmail;
    }

    public function process(Request $request, TripayService $tripay)
    {
        $userId = null;
        $token = $request->bearerToken();
        if ($token) {
            $accessToken = \Laravel\Sanctum\PersonalAccessToken::findToken($token);
            if ($accessToken && $accessToken->tokenable) {
                auth('sanctum')->setUser($accessToken->tokenable);
                $userId = $accessToken->tokenable->id;
            }
        }
        
        $user = $token ? auth('sanctum')->user() : null;

        $request->validate([
            'product_id'      => 'required',
            'target'          => 'required|string',
            'payment_method'  => 'required|string',
            'customer_phone'  => 'required|string',
            'customer_email'  => 'nullable|email',
            'voucher_code'    => 'nullable|string',
            'zone_id'         => 'nullable|string'
        ]);

        if ($request->product_id === 'BTOKEN-DYNAMIC') {
            $amount = $request->dynamic_amount;
            if (!$amount || !is_numeric($amount) || $amount < 10000) {
                return response()->json(['status' => 'error', 'message' => 'Minimal top up BTOKEN adalah 10.000'], 400);
            }
            
            $product = new Product([
                'nama' => 'Top Up ' . number_format($amount, 0, ',', '.') . ' BTOKEN',
                'kode_produk' => 'BTOKEN-DYNAMIC',
                'harga_jual' => $amount,
                'harga_provider' => 0,
                'provider' => 'BTOKEN',
                'brand' => 'BTOKEN',
            ]);
            $product->id = 'BTOKEN-DYNAMIC';
            $price = $amount;
        } else {
            $product = Product::find($request->product_id);
            if (!$product) {
                return response()->json(['status' => 'error', 'message' => 'Produk tidak ditemukan'], 404);
            }
            $price = $product->harga_jual; 
            
            // Check Flash Sale
            $isFlashSale = false;
            if ($product->sts_flash_sale === 'Ya' && $product->waktu_akhir_fs && strtotime($product->waktu_akhir_fs) > time()) {
                $isFlashSale = true;
                $price = $product->harga_fs;
            }

            if (auth('sanctum')->check()) {
                $role = auth('sanctum')->user()->role ?? 'Member';
                if ($isFlashSale) {
                    if ($role === 'Reseller Basic') $price = $product->harga_fs_basic;
                    if ($role === 'Reseller Gold') $price = $product->harga_fs_gold;
                    if ($role === 'Reseller Platinum') $price = $product->harga_fs_platinum;
                } else {
                    if ($role === 'Reseller Basic') $price = $product->harga_basic;
                    if ($role === 'Reseller Gold') $price = $product->harga_gold;
                    if ($role === 'Reseller Platinum') $price = $product->harga_platinum;
                }
            }
        }

        $originalPrice = $price;
        $discountAmount = 0;
        $appliedVoucher = null;
        if ($request->filled('voucher_code')) {
            if ($request->product_id === 'BTOKEN-DYNAMIC') {
                return response()->json(['status' => 'error', 'message' => 'Voucher tidak dapat digunakan untuk isi saldo BTOKEN'], 400);
            }

            $voucher = \App\Models\Voucher::where('kode', $request->voucher_code)
                                          ->where('status', 'Aktif')
                                          ->where('kuota', '>', 0)
                                          ->first();
            if ($voucher) {
                $discountAmount = $price * ($voucher->persen_diskon / 100);
                $price = $price - $discountAmount;
                $appliedVoucher = $voucher;
            } else {
                return response()->json(['status' => 'error', 'message' => 'Voucher tidak valid atau kuota habis'], 400);
            }
        }

        // Atomic check and decrement for voucher
        if ($appliedVoucher) {
            $affectedVoucher = \App\Models\Voucher::where('id', $appliedVoucher->id)->where('kuota', '>', 0)->decrement('kuota');
            if (!$affectedVoucher) {
                return response()->json(['status' => 'error', 'message' => 'Voucher kuota sudah habis, silakan coba lagi tanpa voucher'], 400);
            }
        }


        $merchantRef = 'INV-' . time() . '-' . rand(1000, 9999);
        $totalPembayaran = $price;
        $feeMerchant = 0;
        $payCode = '';
        $checkoutUrl = '';
        $instructions = [];

        if ($request->payment_method === 'BTOKEN') {
            if (!auth('sanctum')->check()) {
                if ($appliedVoucher) \App\Models\Voucher::where('id', $appliedVoucher->id)->increment('kuota');
                return response()->json(['status' => 'error', 'message' => 'Anda harus login untuk menggunakan Saldo BTOKEN'], 401);
            }
            
            $user = auth('sanctum')->user();

            if (($product->provider ?? '') === 'BTOKEN') {
                if ($appliedVoucher) \App\Models\Voucher::where('id', $appliedVoucher->id)->increment('kuota');
                return response()->json(['status' => 'error', 'message' => 'Tidak dapat topup BTOKEN menggunakan BTOKEN'], 400);
            }
            
            // Deduct balance atomically
            $balanceBefore = $user->balance;
            $affectedUser = \App\Models\User::where('id', $user->id)
                                            ->where('balance', '>=', $price)
                                            ->decrement('balance', $price);
                                            
            if (!$affectedUser) {
                if ($appliedVoucher) \App\Models\Voucher::where('id', $appliedVoucher->id)->increment('kuota');
                return response()->json(['status' => 'error', 'message' => 'Saldo BTOKEN tidak mencukupi'], 400);
            }
            
            $merchantRef = 'INV-' . time() . '-' . rand(1000, 9999);
            $totalPembayaran = $price;
            $tripayRef = $merchantRef;
            $payCode = 'PAID_BTOKEN';
            
            \App\Models\Transaction::create([
                'user_id' => $user->id,
                'type' => 'payment',
                'amount' => $price,
                'balance_before' => $balanceBefore,
                'balance_after' => $user->balance,
                'reference_id' => $merchantRef, // temporary reference
                'description' => 'Pembayaran pesanan dengan BTOKEN'
            ]);
            
            $statusPembayaran = 'Paid';
            $statusPembelian = 'Proses';
            
        } elseif ($request->payment_method === 'QRIS_STATIC') {
            // Generate unique 3-digit code
            do {
                $uniqueCode = rand(1, 500);
            } while (\App\Models\Order::where('status_pembayaran', 'Unpaid')
                        ->where('batas_pembayaran', '>', date('Y-m-d H:i:s'))
                        ->whereRaw('total_pembayaran % 1000 = ?', [$uniqueCode])
                        ->exists());

            $totalPembayaran = $price + $uniqueCode;
            
            try {
                $qrisService = new \App\Services\QRISService();
                $payCode = $qrisService->generateDynamic($totalPembayaran);
            } catch (\Exception $e) {
                if ($appliedVoucher) \App\Models\Voucher::where('id', $appliedVoucher->id)->increment('kuota');
                return response()->json([
                    'status'  => 'error',
                    'message' => 'Metode pembayaran QRIS Statis belum dikonfigurasi. Gunakan metode lain.',
                ], 400);
            }
            
            // Reference palsu karena bukan dari Tripay
            $tripayRef = $merchantRef; 
            
            $instructions = [
                ['title' => 'Cara Pembayaran QRIS', 'steps' => ['Scan kode QR menggunakan aplikasi e-wallet atau m-banking Anda', 'Pastikan nominal sesuai hingga 3 digit terakhir']]
            ];
            
            $statusPembayaran = 'Unpaid';
            $statusPembelian = 'Pending';
        } else {
            // Hit Tripay to get payment instruction
            $tripayResponse = $tripay->requestTransaction(
                $request->payment_method,
                $price,
                $user?->nama ?? 'Guest',
                self::resolveCustomerEmail($user, $request->input('customer_email')) ?? 'guest@achillstore.com',
                $request->customer_phone,
                [
                    [
                        'sku' => $product->kode_produk,
                        'name' => $product->nama,
                        'price' => $price,
                        'quantity' => 1
                    ]
                ],
                env('APP_FRONTEND_URL', config('app.url')) . '/invoice/' // Frontend invoice return URL
            );

            if (!$tripayResponse['success']) {
                if ($appliedVoucher) \App\Models\Voucher::where('id', $appliedVoucher->id)->increment('kuota');
                return response()->json(['status' => 'error', 'message' => 'Failed to create payment via Gateway'], 500);
            }

            $tripayRef = $tripayResponse['data']['reference'];
            $merchantRef = $tripayResponse['data']['merchant_ref'];
            $feeMerchant = $tripayResponse['data']['fee_merchant'] ?? 0;
            $totalPembayaran = $tripayResponse['data']['amount'];
            $payCode = $tripayResponse['data']['pay_code'] ?? '';
            $checkoutUrl = $tripayResponse['data']['checkout_url'] ?? '';
            $statusPembayaran = 'Unpaid';
            $statusPembelian = 'Pending';
        }

        $order = Order::create([
            'user_id' => $userId,
            'order_id' => $tripayRef,
            'trx_id' => $merchantRef,
            'games' => $product->brand ?? 'Unknown',
            'produk' => $product->nama,
            'kode_produk' => $product->kode_produk,
            'uid' => $request->target,
            'server' => $request->zone_id ?? '',
            'nama_target' => $request->target_name ?? '',
            'harga_provider' => $product->harga_provider,
            'harga_jual' => $originalPrice,
            'keuntungan' => $price - $product->harga_provider,
            'fee' => $feeMerchant ?? 0,
            'promo' => $discountAmount,
            'total_pembayaran' => $totalPembayaran,
            'provider' => $product->provider ?: 'Digiflazz',
            'metode_pembayaran' => $request->payment_method,
            'metode_kode' => $request->payment_method,
            'kode_pembayaran' => $payCode,
            'status_pembayaran' => $statusPembayaran ?? 'Unpaid',
            'batas_pembayaran' => date('Y-m-d H:i:s', time() + 1800), // 30 minutes
            'cara_bayar' => json_encode($instructions),
            'status_pembelian' => $statusPembelian ?? 'Pending',
            'nomor_whatsapp'    => $request->customer_phone,
            'checkout_url'     => $checkoutUrl,
            'status_escrow'    => 'tidak_berlaku',
        ]);

        // Voucher quota is already decremented safely above

        if ($request->payment_method === 'BTOKEN') {
            \App\Jobs\ProcessTopupJob::dispatch($order);
        }

        return response()->json([
            'status' => 'success',
            'data' => [
                'order' => $order,
                'checkout_url' => $checkoutUrl,
                'qris_string' => $request->payment_method === 'QRIS_STATIC' ? $payCode : null
            ]
        ]);
    }
}
