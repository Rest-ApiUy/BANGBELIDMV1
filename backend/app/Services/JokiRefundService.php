<?php

namespace App\Services;

use App\Models\JokiOrder;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class JokiRefundService
{
    /**
     * Refund a BTOKEN-paid joki order exactly once.
     *
     * External payment methods are marked Pending because they require a
     * manual refund through the original payment provider.
     */
    public function refund(JokiOrder $order): bool
    {
        return DB::transaction(function () use ($order): bool {
            $lockedOrder = JokiOrder::query()
                ->whereKey($order->getKey())
                ->lockForUpdate()
                ->firstOrFail();

            if (in_array($lockedOrder->status_refund, ['Refunded', 'Ya'], true)) {
                return false;
            }

            if ($lockedOrder->metode_pembayaran !== 'BTOKEN' || !$lockedOrder->user_id) {
                $lockedOrder->update(['status_refund' => 'Pending']);
                return false;
            }

            $user = User::query()
                ->whereKey($lockedOrder->user_id)
                ->lockForUpdate()
                ->first();

            if (!$user) {
                $lockedOrder->update(['status_refund' => 'Pending']);
                return false;
            }

            $amount = (float) $lockedOrder->total_pembayaran;
            $balanceBefore = (float) $user->balance;
            $balanceAfter = $balanceBefore + $amount;

            User::query()
                ->whereKey($user->getKey())
                ->increment('balance', $amount);

            Transaction::create([
                'user_id' => $user->getKey(),
                'type' => 'refund',
                'amount' => $amount,
                'balance_before' => $balanceBefore,
                'balance_after' => $balanceAfter,
                'reference_id' => $lockedOrder->order_id,
                'description' => 'Refund Joki MCGG - ' . $lockedOrder->produk,
            ]);

            $lockedOrder->update(['status_refund' => 'Refunded']);

            return true;
        });
    }
}
