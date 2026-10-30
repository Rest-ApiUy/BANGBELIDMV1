<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Services\TripayService;
use App\Models\Order;
use App\Models\Product;
use App\Models\Transaction;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;
use App\Notifications\TopupSuccessNotification;

class WebhookController extends Controller
{
    public function tripay(Request $request, TripayService $tripayService)
    {
        $callbackSignature = $request->server('HTTP_X_CALLBACK_SIGNATURE');
        $json = $request->getContent();

        if (!$tripayService->validateSignature($callbackSignature, $json)) {
            return response()->json(['success' => false, 'message' => 'Invalid signature'], 400);
        }

        $event = $request->server('HTTP_X_CALLBACK_EVENT');
        if ($event !== 'payment_status') {
            return response()->json(['success' => false, 'message' => 'Event not handled']);
        }

        $data = json_decode($json);
        $merchantRef = $data->merchant_ref;
        $status = $data->status;

        try {
            \Illuminate\Support\Facades\DB::beginTransaction();

            // Cek apakah ini pesanan Joki
            if (str_starts_with($merchantRef, 'JOKI-')) {
                $jokiOrder = \App\Models\JokiOrder::where('trx_id', $merchantRef)->lockForUpdate()->first();

                if (!$jokiOrder) {
                    \Illuminate\Support\Facades\DB::rollBack();
                    return response()->json(['success' => false, 'message' => 'Joki Order not found'], 404);
                }

                if ($jokiOrder->status_pembayaran === 'Paid') {
                    \Illuminate\Support\Facades\DB::rollBack();
                    return response()->json(['success' => true, 'message' => 'Joki Order already paid']);
                }

                if ($status === 'PAID') {
                    $jokiOrder->status_pembayaran = 'Paid';
                    $jokiOrder->status_pembelian = 'Pending';
                    $jokiOrder->save();

                    // Kirim notifikasi WhatsApp
                    (new \App\Services\JokiNotificationService())->send($jokiOrder, 'Paid');

                    Log::info("Joki Order {$merchantRef} marked as PAID via Tripay Webhook");
                } elseif (in_array($status, ['EXPIRED', 'FAILED'])) {
                    $jokiOrder->status_pembayaran = 'Canceled';
                    $jokiOrder->status_pembelian = 'Gagal';
                    $jokiOrder->save();
                }

                \Illuminate\Support\Facades\DB::commit();
                return response()->json(['success' => true]);
            }

            // --- Jika bukan Joki, proses sebagai Order Reguler ---
            $order = Order::where('trx_id', $merchantRef)->lockForUpdate()->first();

            if (!$order) {
                \Illuminate\Support\Facades\DB::rollBack();
                return response()->json(['success' => false, 'message' => 'Order not found'], 404);
            }

            if ($order->status_pembayaran === 'Paid') {
                \Illuminate\Support\Facades\DB::rollBack();
                return response()->json(['success' => true, 'message' => 'Order already paid']);
            }

            if ($status === 'PAID') {
                $order->status_pembayaran = 'Paid';
                $order->status_pembelian = 'Proses';
                $order->save();

                // Dispatch event to frontend via Reverb
                event(new \App\Events\OrderUpdated($order));

                if ($order->provider === 'BTOKEN') {
                    $order->status_pembelian = 'Sukses';
                    $order->save();
                    
                    $user = \App\Models\User::find($order->user_id);
                    if ($user) {
                        $productModel = Product::where('kode_produk', $order->kode_produk)->first();
                        $amount = $productModel && $productModel->quantity_number > 0 ? $productModel->quantity_number : $order->harga_jual;
                        
                        $balanceBefore = $user->balance;
                        $user->increment('balance', $amount);
                        
                        Transaction::create([
                            'user_id' => $user->id,
                            'type' => 'deposit',
                            'amount' => $amount,
                            'balance_before' => $balanceBefore,
                            'balance_after' => $user->fresh()->balance,
                            'reference_id' => $order->order_id,
                            'description' => 'Topup BTOKEN ' . $order->order_id
                        ]);
                    }
                } else {
                    // Here we would dispatch the Job to process topup via Digiflazz
                    \App\Jobs\ProcessTopupJob::dispatch($order);
                }
                
                // Distribute affiliate commission if user has referrer
                $orderUser = $order->user;
                if ($orderUser && $orderUser->referred_by_id) {
                    $referrer = $orderUser->referrer;
                    if ($referrer) {
                        // Commission is 10% of profit
                        $commission = round($order->keuntungan * 0.10); 
                        if ($commission > 0) {
                            $balanceBefore = $referrer->balance;
                            $referrer->increment('balance', $commission);
                            
                            Transaction::create([
                                'user_id'        => $referrer->id,
                                'type'           => 'commission',
                                'amount'         => $commission,
                                'balance_before' => $balanceBefore,
                                'balance_after'  => $referrer->fresh()->balance,
                                'reference_id'   => $order->order_id,
                                'description'    => 'Komisi dari pembelian ' . $order->order_id
                            ]);
                        }
                    }
                }
                
                Log::info("Order {$merchantRef} marked as PAID via Webhook");
            } elseif (in_array($status, ['EXPIRED', 'FAILED'])) {
                $order->status_pembayaran = 'Canceled';
                $order->status_pembelian = 'Gagal';
                $order->save();
            }

            \Illuminate\Support\Facades\DB::commit();
            return response()->json(['success' => true]);
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\DB::rollBack();
            Log::error("Webhook Tripay Exception: " . $e->getMessage());
            return response()->json(['success' => false, 'message' => 'Server Error'], 500);
        }
    }

    public function digiflazz(Request $request)
    {
        $signature = $request->header('X-Hub-Signature');
        $payload = $request->getContent();
        $secret = env('DIGIFLAZZ_WEBHOOK_SECRET');

        if (!$secret) {
            return response()->json(['success' => false, 'message' => 'Webhook secret not configured'], 500);
        }
        
        if (!$signature) {
            return response()->json(['success' => false, 'message' => 'Missing signature header'], 400);
        }

        $hash = 'sha1=' . hash_hmac('sha1', $payload, $secret);
        if (!hash_equals($hash, $signature)) {
            return response()->json(['success' => false, 'message' => 'Invalid signature'], 400);
        }

        $data = json_decode($payload, true);
        
        if (isset($data['data']['ref_id'])) {
            $refId = $data['data']['ref_id'];
            $status = $data['data']['status'];
            $sn = $data['data']['sn'] ?? $data['data']['message'] ?? '';
            $tele = $data['data']['tele'] ?? '';
            
            try {
                \Illuminate\Support\Facades\DB::beginTransaction();
                
                $order = Order::where('trx_id', $refId)->lockForUpdate()->first();
                
                if ($order && in_array($order->status_pembelian, ['Pending', 'Proses'])) {
                    if ($status === 'Gagal' || $status === 'Sukses') {
                        $order->status_pembelian = $status;
                        $order->note = $sn;
                        $order->save();
                        
                        event(new \App\Events\OrderUpdated($order));
                        Log::info("Webhook Digiflazz: Order {$refId} status updated to {$status}");
                        
                        // If status is Sukses and it's a voucher, send WhatsApp via Fonnte
                        if ($status === 'Sukses' && $order->nomor_whatsapp) {
                                                    $isVoucher = false;
                                                    $game = \App\Models\Game::where('nama', $order->games)->orWhere('brand', $order->games)->first();
                                                    if ($game && $game->kategori === 'Voucher') {
                                                        $isVoucher = true;
                                                    }
                            
                                                    $token = env('FONNTE_TOKEN');
                                                    if ($token) {
                                                        $buyerName = $order->user ? $order->user->nama : 'Pelanggan';
                                                        if ($isVoucher) {
                                                            $message = "Halo *{$buyerName}*,\n\nTransaksi Anda *BERHASIL* diproses!\n\n🧾 *Invoice:* {$order->order_id}\n🎮 *Produk:* {$order->produk}\n\n*KODE VOUCHER / SN ANDA:*\n*{$sn}*\n\nTerima kasih telah berbelanja!";
                                                        } else {
                                                            $target = $order->uid . ($order->server ? " ({$order->server})" : "");
                                                            $message = "Halo *{$buyerName}*,\n\nTransaksi Anda *BERHASIL* diproses!\n\n🧾 *Invoice:* {$order->order_id}\n🎮 *Produk:* {$order->produk}\n🎯 *Tujuan:* {$target}\n\nCatatan: {$sn}\n\nTerima kasih telah berbelanja!";
                                                        }
                                
                                                        try {
                                                            \Illuminate\Support\Facades\Http::withHeaders([
                                                                'Authorization' => $token
                                                            ])->post('https://api.fonnte.com/send', [
                                                                'target' => $order->nomor_whatsapp,
                                                                'message' => $message,
                                                            ]);
                                                        } catch (\Exception $e) {
                                                            Log::error("Fonnte Exception for {$order->order_id}: " . $e->getMessage());
                                                        }
                                                    }
                                                }
                        
                                                // Kirim Notifikasi Email ke Buyer
                                                if ($status === 'Sukses' && $order->user && $order->user->email) {
                                                    try {
                                                        $order->user->notify(new TopupSuccessNotification($order));
                                                    } catch (\Exception $e) {
                                                        Log::error("Email Notification Exception for {$order->order_id}: " . $e->getMessage());
                                                    }
                                                }
                                            }
                                        }
                
                \Illuminate\Support\Facades\DB::commit();
            } catch (\Exception $e) {
                \Illuminate\Support\Facades\DB::rollBack();
                Log::error("Webhook Digiflazz Exception: " . $e->getMessage());
                return response()->json(['success' => false, 'message' => 'Server Error'], 500);
            }
        }
        
        return response()->json(['success' => true]);
    }

    public function qrisStatic(Request $request)
    {
        $secret = config('services.qris_listener.secret');
        $headerToken = $request->header('X-Listener-Token');

        if (! is_string($secret) || $secret === '') {
            Log::critical('QRIS listener webhook rejected: listener secret is not configured.');
            return response()->json(['success' => false, 'message' => 'Webhook unavailable.'], 503);
        }

        if (! is_string($headerToken) || ! hash_equals($secret, $headerToken)) {
            return response()->json(['success' => false, 'message' => 'Unauthorized.'], 403);
        }

        $data = $request->validate([
            'title' => 'required|string|max:255',
            'text' => 'required|string|max:2000',
        ]);

        if (! preg_match('/Rp\s*([\d.]+)/i', $data['text'], $matches)) {
            return response()->json(['success' => false, 'message' => 'Nominal pembayaran tidak ditemukan.'], 400);
        }

        $amount = (int) str_replace('.', '', $matches[1]);
        if ($amount <= 0) {
            return response()->json(['success' => false, 'message' => 'Nominal pembayaran tidak valid.'], 400);
        }

        try {
            $result = DB::transaction(function () use ($amount): array {
                $orders = Order::where('status_pembayaran', 'Unpaid')
                    ->where('metode_pembayaran', 'QRIS_STATIC')
                    ->where('batas_pembayaran', '>', now())
                    ->where('total_pembayaran', $amount)
                    ->lockForUpdate()
                    ->limit(2)
                    ->get();

                $jokiOrders = \App\Models\JokiOrder::where('status_pembayaran', 'Unpaid')
                    ->where('metode_pembayaran', 'QRIS_STATIC')
                    ->where('batas_pembayaran', '>', now())
                    ->where('total_pembayaran', $amount)
                    ->lockForUpdate()
                    ->limit(2)
                    ->get();

                $matchCount = $orders->count() + $jokiOrders->count();
                if ($matchCount > 1) {
                    return ['http' => 409];
                }
                if ($matchCount === 0) {
                    return ['http' => 404];
                }

                if ($jokiOrder = $jokiOrders->first()) {
                    $jokiOrder->status_pembayaran = 'Paid';
                    $jokiOrder->status_pembelian = 'Pending';
                    $jokiOrder->save();
                    return ['type' => 'joki', 'record' => $jokiOrder];
                }

                $order = $orders->first();
                $order->status_pembayaran = 'Paid';
                $order->status_pembelian = 'Proses';
                $order->save();
                event(new \App\Events\OrderUpdated($order));

                if ($order->provider === 'BTOKEN') {
                    $user = \App\Models\User::whereKey($order->user_id)->lockForUpdate()->first();
                    $product = Product::where('kode_produk', $order->kode_produk)->first();
                    $creditAmount = $product && (float) $product->quantity_number > 0
                        ? (float) $product->quantity_number
                        : (float) $order->harga_jual;

                    if (! $user || $creditAmount <= 0) {
                        $order->status_pembelian = 'Gagal';
                        $order->note = 'Akun atau nominal kredit BTOKEN tidak valid; refund/manual review diperlukan.';
                        $order->save();
                        Log::critical("QRIS Static BTOKEN order {$order->order_id} paid but could not be credited; manual review required.");
                        return ['type' => 'order', 'record' => $order];
                    }

                    $balanceBefore = $user->balance;
                    $user->increment('balance', $creditAmount);
                    $order->status_pembelian = 'Sukses';
                    $order->save();
                    Transaction::create([
                        'user_id' => $user->id,
                        'type' => 'deposit',
                        'amount' => $creditAmount,
                        'balance_before' => $balanceBefore,
                        'balance_after' => $user->fresh()->balance,
                        'reference_id' => $order->order_id,
                        'description' => 'Topup BTOKEN ' . $order->order_id,
                    ]);
                } else {
                    $product = Product::where('kode_produk', $order->kode_produk)->first();
                    if (! $product) {
                        $order->status_pembelian = 'Gagal';
                        $order->note = 'Produk tidak ditemukan saat konfirmasi pembayaran; refund/manual review diperlukan.';
                        $order->save();
                        Log::critical("QRIS Static order {$order->order_id} paid but product is missing; manual review required.");
                    } elseif ($product->provider === 'Manual') {
                        $order->status_pembelian = 'Sukses';
                        $order->save();
                    } elseif ($product->provider === 'Digiflazz') {
                        \App\Jobs\ProcessTopupJob::dispatch($order)->afterCommit();
                    } else {
                        $order->status_pembelian = 'Gagal';
                        $order->note = 'Provider produk tidak didukung; refund/manual review diperlukan.';
                        $order->save();
                        Log::critical("QRIS Static order {$order->order_id} has unsupported provider {$product->provider}; manual review required.");
                    }
                }

                return ['type' => 'order', 'record' => $order];
            });

            if (isset($result['http'])) {
                $status = $result['http'];
                return response()->json([
                    'success' => false,
                    'message' => $status === 409
                        ? 'Nominal pembayaran cocok dengan lebih dari satu pesanan; perlu pemeriksaan manual.'
                        : 'Transaksi tidak ditemukan atau sudah kedaluwarsa.',
                ], $status);
            }

            if (($result['type'] ?? null) === 'joki') {
                $jokiOrder = $result['record'];
                try {
                    (new \App\Services\JokiNotificationService())->send($jokiOrder, 'Paid');
                } catch (\Throwable $e) {
                    Log::warning('Joki payment notification failed after payment confirmation: ' . $e->getMessage());
                }
                Log::info("QRIS Static Auto-verified for JokiOrder {$jokiOrder->order_id} via Webhook Listener.");
                return response()->json(['success' => true, 'message' => 'Pembayaran QRIS Static Joki otomatis dikonfirmasi.']);
            }

            $order = $result['record'];
            Log::info("QRIS Static Auto-verified for order {$order->order_id} via Webhook Listener.");
            return response()->json(['success' => true, 'message' => 'Pembayaran QRIS Static otomatis dikonfirmasi.']);
        } catch (\Throwable $e) {
            Log::error('Webhook QRIS Static Exception: ' . $e->getMessage());
            return response()->json(['success' => false, 'message' => 'Server Error'], 500);
        }
    }

}
