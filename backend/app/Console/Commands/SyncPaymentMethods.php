<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

class SyncPaymentMethods extends Command
{
    protected $signature = 'payment:sync';
    protected $description = 'Sync payment methods including QRIS Static and Tripay channels';

    public function handle(\App\Services\TripayService $tripay)
    {
        $this->info('🔄 Syncing Payment Methods...');

        // 1. Insert QRIS Static
        \App\Models\PaymentMethod::updateOrCreate(
            ['kode' => 'QRIS_STATIC'],
            [
                'nama' => 'QRIS (0% Fee)',
                'kategori' => 'E-Wallet & QRIS',
                'provider' => 'Internal',
                'keterangan' => 'Scan menggunakan semua E-Wallet & Mobile Banking',
                'web_manage' => true,
            ]
        );
        $this->info('✅ QRIS Static registered successfully.');

        // 2. Fetch from Tripay
        $this->info('📡 Fetching channels from Tripay...');
        $response = $tripay->getPaymentChannels();

        if (isset($response['success']) && $response['success']) {
            $channels = $response['data'];
            foreach ($channels as $channel) {
                if (!$channel['active']) continue;

                // Map category
                $kategori = 'Lainnya';
                if ($channel['group'] === 'E-Wallet') $kategori = 'E-Wallet & QRIS';
                elseif ($channel['group'] === 'Virtual Account') $kategori = 'Virtual Account';
                elseif ($channel['group'] === 'Convenience Store') $kategori = 'Retail / Minimarket';
                
                \App\Models\PaymentMethod::updateOrCreate(
                    ['kode' => $channel['code']],
                    [
                        'nama' => $channel['name'],
                        'kategori' => $kategori,
                        'provider' => 'Tripay',
                        'keterangan' => 'Diproses secara otomatis (Total biaya termasuk admin)',
                        'web_manage' => true,
                    ]
                );
            }
            $this->info('✅ Tripay channels registered successfully.');
        } else {
            $this->error('❌ Failed to fetch Tripay channels.');
        }

        return self::SUCCESS;
    }
}
