<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use App\Models\Order;

class TopupSuccessNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public Order $order)
    {
    }

    public function via($notifiable): array
    {
        return ['mail'];
    }

    public function toMail($notifiable): MailMessage
    {
        $order = $this->order;
        $isVoucher = false;
        $game = \App\Models\Game::where('nama', $order->games)
            ->orWhere('brand', $order->games)
            ->first();
        if ($game && $game->kategori === 'Voucher') {
            $isVoucher = true;
        }

        $target = $order->uid . ($order->server ? " ({$order->server})" : "");

        return (new MailMessage)
            ->subject("Transaksi Berhasil - {$order->order_id}")
            ->greeting("Halo " . ($notifiable->nama ?? 'Pelanggan') . ",")
            ->line("Transaksi Anda **BERHASIL** diproses!")
            ->line("🧾 **Invoice:** {$order->order_id}")
            ->line("🎮 **Produk:** {$order->produk}")
            ->when($isVoucher, function ($mail) use ($order) {
                $note = $order->note ?? '';
                return $mail->line("**KODE VOUCHER / SN ANDA:**\n{$note}");
            }, function ($mail) use ($target) {
                return $mail->line("🎯 **Tujuan:** {$target}");
            })
            ->line("Terima kasih telah berbelanja di BangBeliDM!")
            ->salutation("Salam, Tim BangBeliDM");
    }
}