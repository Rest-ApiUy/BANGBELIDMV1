<?php

namespace App\Jobs;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Foundation\Bus\Dispatchable;
use App\Models\Order;
use App\Services\DigiflazzService;
use Illuminate\Support\Facades\Log;
use App\Notifications\TopupSuccessNotification;

class ProcessTopupJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $order;

    /**
     * Create a new job instance.
     */
    public function __construct(Order $order)
    {
        $this->order = $order;
    }

    /**
     * Execute the job.
     */
    public function handle(DigiflazzService $digiflazz): void
    {
        // Reload order dari database untuk memastikan data terbaru
        $this->order = $this->order->fresh();

        if (!$this->order) {
            Log::error('ProcessTopupJob: Order tidak ditemukan setelah reload.');
            return;
        }

        // Hanya proses jika status pembelian adalah Proses
        if ($this->order->status_pembelian !== 'Proses') {
            Log::info("ProcessTopupJob: Order {$this->order->order_id} dilewati, status: {$this->order->status_pembelian}");
            return;
        }

        // Hanya proses ke Digiflazz jika provider-nya Digiflazz
        if ($this->order->provider !== 'Digiflazz') {
            Log::info("ProcessTopupJob: Order {$this->order->order_id} provider bukan Digiflazz ({$this->order->provider}), dilewati.");
            return;
        }

        $response = $digiflazz->createTransaction(
            $this->order->kode_produk,
            $this->order->uid . $this->order->server,
            $this->order->trx_id
        );

        if (isset($response['data'])) {
            $status = $response['data']['status'];
            $note = $response['data']['sn'] ?? $response['data']['message'] ?? '';

            if ($status === 'Gagal') {
                $this->order->status_pembelian = 'Gagal';
                $this->order->note = $note;
                $this->order->save();
                event(new \App\Events\OrderUpdated($this->order));
                // Here we might want to initiate a Refund process
            } elseif ($status === 'Sukses') {
                $this->order->status_pembelian = 'Sukses';
                $this->order->note = $note;
                $this->order->save();
                event(new \App\Events\OrderUpdated($this->order));
                
                // Cek apakah ini produk voucher
                $isVoucher = false;
                $game = \App\Models\Game::where('nama', $this->order->games)->orWhere('brand', $this->order->games)->first();
                if ($game && $game->kategori === 'Voucher') {
                    $isVoucher = true;
                }

                // Kirim Notifikasi WA via Fonnte
                $token = env('FONNTE_TOKEN');
                $phone = $this->order->nomor_whatsapp;
                
                if ($token && $phone) {
                    $buyerName = $this->order->user ? $this->order->user->nama : 'Pelanggan';
                    
                    if ($isVoucher) {
                        $message = "Halo *{$buyerName}*,\n\nTransaksi Anda *BERHASIL* diproses!\n\n🧾 *Invoice:* {$this->order->order_id}\n🎮 *Produk:* {$this->order->produk}\n\n*KODE VOUCHER / SN ANDA:*\n*{$note}*\n\nTerima kasih telah berbelanja!";
                    } else {
                        $target = $this->order->uid . ($this->order->server ? " ({$this->order->server})" : "");
                        $message = "Halo *{$buyerName}*,\n\nTransaksi Anda *BERHASIL* diproses!\n\n🧾 *Invoice:* {$this->order->order_id}\n🎮 *Produk:* {$this->order->produk}\n🎯 *Tujuan:* {$target}\n\nTerima kasih telah berbelanja!";
                    }

                    try {
                        \Illuminate\Support\Facades\Http::withHeaders([
                            'Authorization' => $token
                        ])->post('https://api.fonnte.com/send', [
                            'target' => $phone,
                            'message' => $message,
                        ]);
                    } catch (\Exception $e) {
                        Log::error("Fonnte Exception on Success for {$this->order->order_id}: " . $e->getMessage());
                    }
                }

                // Kirim Notifikasi Email ke Buyer
                if ($this->order->user && $this->order->user->email) {
                    try {
                        $this->order->user->notify(new TopupSuccessNotification($this->order));
                    } catch (\Exception $e) {
                        Log::error("Email Notification Exception on Success for {$this->order->order_id}: " . $e->getMessage());
                    }
                }
            }
            // If Pending, it remains Pending/Proses until Digiflazz webhook updates it
        } else {
            Log::error("Digiflazz topup failed for order {$this->order->order_id}", $response ?? []);
        }
    }
}
