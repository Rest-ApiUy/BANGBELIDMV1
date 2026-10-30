<?php

namespace App\Services;

use App\Mail\JokiStatusMail;
use App\Models\JokiOrder;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class JokiNotificationService
{
    /**
     * Send WhatsApp notification using Fonnte.
     */
    public function send(JokiOrder $order, string $type): bool
    {
        $message = $this->messageFor($order, $type);

        if ($message === null) {
            return false;
        }

        $token = env('FONNTE_TOKEN');
        $phone = $order->nomor_whatsapp;
        $whatsappSent = false;

        $customerName = $order->user ? $order->user->nama : 'Pelanggan';
        $message = "";

        switch ($type) {
            case 'Paid':
                $message = "Halo *{$customerName}*,\n\nPembayaran Anda untuk pesanan Joki telah *BERHASIL*.\n\n🧾 *Invoice:* {$order->order_id}\n🎮 *Game:* {$order->games}\n📦 *Paket:* {$order->produk}\n\nPesanan Anda akan segera kami assign ke worker kami. Mohon ditunggu ya! 🎮✨\n\nTerima kasih telah mempercayai joki Anda kepada McGogoy!";
                break;
            
            case 'Proses':
                $workerName = $order->worker ? $order->worker->nama : 'Tim Kami';
                $message = "Halo *{$customerName}*,\n\nKabar baik! Pesanan Joki Anda (*{$order->order_id}*) saat ini *SEDANG DIKERJAKAN* oleh worker kami: *{$workerName}*.\n\nMohon untuk *TIDAK LOGIN* ke dalam akun game selama proses pengerjaan berlangsung agar tidak terjadi tabrakan login.\n\nKami akan mengabari Anda kembali jika pesanan sudah selesai. Semangat! 🚀";
                break;

            case 'Sukses':
                $message = "Halo *{$customerName}*,\n\nYey! Pesanan Joki Anda telah *SELESAI* dikerjakan dengan sukses! 🎉\n\n🧾 *Invoice:* {$order->order_id}\n📦 *Paket:* {$order->produk}\n\nSilakan login ke akun game Anda untuk mengecek hasilnya. Jika ada masalah, jangan ragu untuk menghubungi admin kami.\n\nTerima kasih telah berlangganan di McGogoy! Ditunggu orderan selanjutnya ya! 🌟";
                break;

            case 'Gagal':
                $message = "Halo *{$customerName}*,\n\nKami mohon maaf, pesanan Joki Anda (*{$order->order_id}*) mengalami kendala dan *TIDAK DAPAT DISELESAIKAN*.\n\n📦 *Paket:* {$order->produk}\n\nAdmin kami akan segera menghubungi Anda untuk proses refund atau solusi lebih lanjut. Mohon maaf atas ketidaknyamanannya. 🙏";
                break;
                
            default:
                return false;
        }

        if ($token && $phone) {
            try {
                $response = Http::withHeaders([
                    'Authorization' => $token
                ])->post('https://api.fonnte.com/send', [
                    'target' => $phone,
                    'message' => $message,
                ]);

            if ($response->successful()) {
                $whatsappSent = true;
                Log::info("Fonnte Joki Notification sent to {$phone} for order {$order->order_id} (Type: {$type})");
            } else {
                Log::warning("Fonnte Joki failed for {$order->order_id}: " . $response->body());
            }
            } catch (\Throwable $e) {
                Log::error("Fonnte Joki Exception for {$order->order_id}: " . $e->getMessage());
            }
        }

        $email = $order->customer_email ?: ($order->user?->email);
        $emailSent = false;
        if ($email) {
            try {
                $subject = match ($type) {
                    'Paid' => '[McGogoy] Pembayaran Diterima - Invoice: ' . $order->order_id,
                    'Proses' => '[McGogoy] Pesanan Sedang Dikerjakan - Invoice: ' . $order->order_id,
                    'Sukses' => '[McGogoy] Pesanan Selesai! - Invoice: ' . $order->order_id,
                    'Gagal' => '[McGogoy] Pesanan Gagal - Invoice: ' . $order->order_id,
                    default => '[McGogoy] Status Pesanan - Invoice: ' . $order->order_id,
                };
                Mail::to($email)->send(new JokiStatusMail($subject, $message));
                $emailSent = true;
                Log::info("Email backup notification sent to {$email} for order {$order->order_id}");
            } catch (\Throwable $e) {
                Log::warning("Email backup failed for {$order->order_id}: " . $e->getMessage());
            }
        }

        return $whatsappSent || $emailSent;
    }

    private function messageFor(JokiOrder $order, string $type): ?string
    {
        $customerName = $order->user?->nama ?: 'Pelanggan';

        return match ($type) {
            'Paid' => "Halo *{$customerName}*, pembayaran pesanan Joki {$order->order_id} telah *BERHASIL*.",
            'Proses' => "Halo *{$customerName}*, pesanan Joki {$order->order_id} sedang *DIKERJAKAN* oleh " . ($order->worker?->nama ?: 'Tim Kami') . ".",
            'Sukses' => "Halo *{$customerName}*, pesanan Joki {$order->order_id} telah *SELESAI* dikerjakan dengan sukses!",
            'Gagal' => "Halo *{$customerName}*, kami mohon maaf pesanan Joki {$order->order_id} *TIDAK DAPAT DISELESAIKAN*. Admin akan menghubungi Anda untuk refund atau solusi.",
            default => null,
        };
    }
}
