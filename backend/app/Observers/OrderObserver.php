<?php

namespace App\Observers;

use App\Models\Order;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class OrderObserver
{
    /**
     * Handle the Order "updated" event.
     */
    public function updated(Order $order): void
    {
        // Detect manual payment approval (e.g. from Filament)
        if ($order->wasChanged('status_pembayaran') && $order->status_pembayaran === 'Paid') {
            if ($order->status_pembelian === 'Pending') {
                $order->status_pembelian = 'Proses';
                $order->saveQuietly();
                
                Log::info("OrderObserver: Manual payment approved for {$order->order_id}. Dispatching ProcessTopupJob.");
                
                // Kirim notifikasi WA Proses
                $this->sendFonnteProsesMessage($order);
                
                if ($order->provider === 'BTOKEN') {
                    // Logic to process BTOKEN deposit if it was QRIS_STATIC
                    $user = User::find($order->user_id);
                    if ($user) {
                        $product = \App\Models\Product::where('kode_produk', $order->kode_produk)->first();
                        $amount = $product && $product->quantity_number > 0 ? $product->quantity_number : $order->harga_jual;
                        
                        $balanceBefore = $user->balance;
                        $user->increment('balance', $amount);
                        
                        Transaction::create([
                            'user_id' => $user->id,
                            'type' => 'deposit',
                            'amount' => $amount,
                            'balance_before' => $balanceBefore,
                            'balance_after' => $user->balance,
                            'reference_id' => $order->order_id,
                            'description' => 'Topup BTOKEN ' . $order->order_id
                        ]);
                        
                        $order->status_pembelian = 'Sukses';
                        $order->saveQuietly();
                    }
                } else {
                    \App\Jobs\ProcessTopupJob::dispatch($order);
                }
            }
        }
    }

    /**
     * Handle the Order "updating" event.
     */
    public function updating(Order $order): void
    {
        // Catch Tripay or other integrations that set status_pembelian = 'Proses' before saving
        if ($order->isDirty('status_pembelian') && $order->status_pembelian === 'Proses') {
            $this->sendFonnteProsesMessage($order);
        }

        // Check if status is changed to Gagal and refund hasn't been processed
        if ($order->isDirty('status_pembelian') && $order->status_pembelian === 'Gagal') {
            
            // BUG FIX: Hanya proses refund jika pesanan sudah dibayar (Paid). 
            // Jika masih Unpaid lalu kedaluwarsa, tidak perlu direfund.
            if ($order->status_pembayaran === 'Paid') {
                // Only process if it hasn't been refunded yet
                if ($order->status_refund === 'Tidak' || empty($order->status_refund)) {
                    
                    $order->status_refund = 'Ya'; // Mark as refunded so we don't process it again

                    // 1. Logged in User -> Refund to BTOKEN balance
                    if ($order->user_id) {
                        $user = User::find($order->user_id);
                        if ($user) {
                            $amount = $order->total_pembayaran;
                            $balanceBefore = $user->balance;
                            
                            $user->increment('balance', $amount);
                            
                            Transaction::create([
                                'user_id' => $user->id,
                                'type' => 'refund',
                                'amount' => $amount,
                                'balance_before' => $balanceBefore,
                                'balance_after' => $user->balance,
                                'reference_id' => $order->order_id,
                                'description' => 'Refund transaksi gagal: ' . $order->order_id
                            ]);
                            
                            Log::info("Refunded {$amount} to User ID {$user->id} for failed order {$order->order_id}");
                            
                            // Send Fonnte WA to Member
                            $this->sendFonnteMessage($order, $user->nama, true);
                        }
                    } 
                    // 2. Guest User -> Send WhatsApp message via Fonnte
                    else {
                        $this->sendFonnteMessage($order, 'Pelanggan', false);
                    }
                }
            }
        }
    }

    /**
     * Send WhatsApp message via Fonnte for Processing state.
     */
    protected function sendFonnteProsesMessage(Order $order)
    {
        $token = env('FONNTE_TOKEN');
        $phone = $order->nomor_whatsapp;
        
        if (!$token || empty($phone)) {
            return;
        }

        $buyerName = $order->user ? $order->user->nama : 'Pelanggan';
        $message = "Halo *{$buyerName}*,\n\nPembayaran untuk pesanan Anda telah kami *TERIMA*.\n\n🧾 *Invoice:* {$order->order_id}\n🎮 *Produk:* {$order->produk}\n\nSaat ini pesanan Anda sedang *DIPROSES* oleh sistem kami. Kami akan mengabari Anda kembali setelah pesanan berhasil dikirimkan.\n\nTerima kasih!";

        try {
            Http::withHeaders([
                'Authorization' => $token
            ])->post('https://api.fonnte.com/send', [
                'target' => $phone,
                'message' => $message,
            ]);
        } catch (\Exception $e) {
            Log::error("Fonnte Proses Exception for {$order->order_id}: " . $e->getMessage());
        }
    }

    /**
     * Send WhatsApp message via Fonnte.
     */
    protected function sendFonnteMessage(Order $order, $buyerName, $isAutoRefunded)
    {
        $token = env('FONNTE_TOKEN');
        $phone = $order->nomor_whatsapp;
        
        if (!$token || empty($phone)) {
            Log::warning("Cannot send WA for failed order {$order->order_id}: Missing token or phone number.");
            return;
        }

        if ($isAutoRefunded) {
            $message = "Halo *{$buyerName}*,\n\nMohon maaf, transaksi Anda dengan Nomor Invoice *{$order->order_id}* untuk produk *{$order->produk}* telah *GAGAL* diproses oleh sistem.\n\nNamun jangan khawatir, *Proses Refund telah BERHASIL diselesaikan*. Dana sebesar Rp" . number_format($order->total_pembayaran, 0, ',', '.') . " telah dikembalikan dan masuk ke Saldo BTOKEN akun Anda. Silakan cek saldo Anda untuk melakukan transaksi kembali.\n\nTerima kasih!";
        } else {
            $message = "Halo *{$buyerName}*,\n\nMohon maaf, transaksi Anda dengan Nomor Invoice *{$order->order_id}* untuk produk *{$order->produk}* telah *GAGAL* diproses oleh sistem.\n\n*Status Refund: BELUM SELESAI*\nKarena Anda checkout sebagai Guest (tanpa login), sistem tidak dapat me-refund otomatis ke saldo akun. Silakan hubungi Admin kami dengan menyertakan bukti pembayaran dan nomor invoice ini agar dana Anda dapat segera dikembalikan secara manual.\n\nTerima kasih!";
        }

        try {
            $response = Http::withHeaders([
                'Authorization' => $token
            ])->post('https://api.fonnte.com/send', [
                'target' => $phone,
                'message' => $message,
            ]);

            $responseData = $response->json();

            if ($response->successful() && isset($responseData['status']) && $responseData['status']) {
                Log::info("Fonnte WA sent for failed order {$order->order_id} to {$phone}");
            } else {
                Log::error("Fonnte API Error for {$order->order_id}: " . json_encode($responseData));
            }
        } catch (\Exception $e) {
            Log::error("Fonnte Exception for {$order->order_id}: " . $e->getMessage());
        }
    }
}
