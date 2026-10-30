<?php

namespace App\Console\Commands;

use App\Models\JokiOrder;
use App\Services\JokiNotificationService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class JokiExpireOrders extends Command
{
    protected $signature = 'joki:expire-orders';
    protected $description = 'Cancel unpaid joki orders that exceeded payment deadline (auto-expire)';

    public function handle()
    {
        $now = now();
        
        // Find unpaid orders where payment deadline has passed
        $expiredOrders = JokiOrder::where('status_pembayaran', 'Unpaid')
            ->whereNotNull('batas_pembayaran')
            ->where('batas_pembayaran', '<=', $now)
            ->get();

        if ($expiredOrders->isEmpty()) {
            $this->info('✓ No expired orders to cancel.');
            return Command::SUCCESS;
        }

        $notificationService = new JokiNotificationService();
        $count = 0;

        foreach ($expiredOrders as $order) {
            $order->update([
                'status_pembayaran' => 'Canceled',
                'status_pembelian' => 'Gagal',
            ]);

            // Send notification
            try {
                $notificationService->send($order, 'Gagal');
            } catch (\Exception $e) {
                Log::warning("Failed to send Gagal notification for order {$order->order_id}: " . $e->getMessage());
            }

            $count++;
            Log::info("Joki order {$order->order_id} auto-expired (deadline: {$order->batas_pembayaran})");
        }

        $this->info("✓ Expired {$count} unpaid orders.");
        return Command::SUCCESS;
    }
}
