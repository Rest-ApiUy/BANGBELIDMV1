<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Services\DigiflazzService;
use App\Models\Product;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Carbon;

class SyncDigiflazzProducts extends Command
{
    protected $signature = 'digiflazz:sync-products
                            {--category= : Filter by specific category (e.g. "game")}
                            {--brand= : Filter by specific brand (e.g. "Mobile Legends")}
                            {--dry-run : Preview without saving to database}
                            {--auto : Silent mode for scheduler (no interactive output)}';

    protected $description = 'Sync products from Digiflazz price list — auto-deactivates products when supplier is down';

    public function handle(DigiflazzService $digiflazz): int
    {
        $isAuto = $this->option('auto');

        if (!$isAuto) {
            $this->info('📡 Fetching price list from Digiflazz...');
        }

        try {
            $response = $digiflazz->getPriceList();
        } catch (\Exception $e) {
            Log::error('SyncDigiflazz: Failed to fetch price list — ' . $e->getMessage());
            if (!$isAuto) {
                $this->error('❌ Gagal terhubung ke Digiflazz: ' . $e->getMessage());
            }
            return self::FAILURE;
        }

        if (!isset($response['data']) || empty($response['data'])) {
            Log::error('SyncDigiflazz: Empty or null response', ['response' => $response]);
            if (!$isAuto) {
                $this->error('❌ Digiflazz mengembalikan data kosong.');
                $this->error('Response: ' . json_encode($response));
            }
            return self::FAILURE;
        }

        // Validasi format data
        $firstItem = is_array($response['data']) ? reset($response['data']) : null;
        if (!is_array($firstItem) || !isset($firstItem['buyer_sku_code'])) {
            Log::error('SyncDigiflazz: Unexpected API format', ['response' => $response]);
            if (!$isAuto) {
                $this->error('❌ Format response Digiflazz tidak sesuai.');
                $this->error('Response: ' . json_encode($response));
            }
            return self::FAILURE;
        }

        $products     = $response['data'];
        $categoryFilter = $this->option('category');
        $brandFilter    = $this->option('brand');
        $isDryRun       = $this->option('dry-run');

        if (!$isAuto) {
            $this->info("✅ Got " . count($products) . " products from Digiflazz.");
        }

        // Filter opsional
        if ($categoryFilter) {
            $products = array_filter($products, fn($p) => stripos($p['category'] ?? '', $categoryFilter) !== false);
        }
        if ($brandFilter) {
            $products = array_filter($products, fn($p) => stripos($p['brand'] ?? '', $brandFilter) !== false);
        }

        // --- DRY RUN ---
        if ($isDryRun) {
            $this->warn('⚠️  DRY RUN — tidak ada yang disimpan ke database.');
            $this->table(
                ['SKU', 'Nama', 'Brand', 'Kategori', 'Harga', 'Digiflazz Status'],
                collect($products)->take(20)->map(fn($p) => [
                    $p['buyer_sku_code'],
                    $p['product_name'],
                    $p['brand'],
                    $p['category'],
                    'Rp ' . number_format($p['price'], 0, ',', '.'),
                    ($p['status'] ?? true) ? '✅ Aktif' : '❌ Nonaktif',
                ])
            );
            return self::SUCCESS;
        }

        // --- SYNC ---
        $created    = 0;
        $updated    = 0;
        $deactivated = 0;
        $reactivated = 0;
        $skipped    = 0;

        // Kumpulkan semua SKU yang ada di Digiflazz
        $digiflazzSkus = collect($products)->pluck('buyer_sku_code')->filter()->values()->all();

        if (!$isAuto) {
            $bar = $this->output->createProgressBar(count($products));
            $bar->start();
        }

        $now = Carbon::now();

        foreach ($products as $item) {
            $sku                 = $item['buyer_sku_code'] ?? null;
            $isSupplierActive    = (bool) ($item['status'] ?? true);
            $hargaProvider       = (int) ($item['price'] ?? 0);
            $brand               = $item['brand'] ?? 'Lainnya';
            $category            = $item['category'] ?? 'Lainnya';
            $productName         = $item['product_name'] ?? '';

            // Pisahkan game berdasarkan region/server (misal: "Mobile Legends (Global)" -> brand: "MOBILE LEGENDS Global")
            if (preg_match('/\((Global|Indonesia|Singapore|Filipina|Thailand|Brazil|Russia|Turkey|Vietnam|Region [^)]+)\)/i', $productName, $matches)) {
                $region = $matches[1];
                $brand = $brand . ' ' . $region;
            }

            $gameSlug            = \Illuminate\Support\Str::slug($brand);

            if (!$sku) {
                $skipped++;
                if (!$isAuto) $bar->advance();
                continue;
            }

            try {
                // Auto-create Game jika belum ada
                if (!empty($brand)) {
                    \App\Models\Game::firstOrCreate(
                        ['brand' => $brand],
                        [
                            'nama'              => $brand,
                            'slug'              => $gameSlug,
                            'kategori'          => $category,
                            'tipe_target'       => 'ID',
                            'validasi_status'   => false,
                        ]
                    );
                }


                // Cek apakah produk sudah ada
                $existing = Product::where('kode_produk', $sku)->first();

                if ($existing) {
                    // -- Update produk existing --

                    // Hitung margin yang sudah dipakai admin (selisih harga jual - harga provider lama)
                    $oldMargin = max(0, (int)$existing->harga_jual - (int)$existing->harga_provider);

                    // Jika admin belum pernah atur margin (margin = 0 atau margin masih default 3%)
                    $defaultMargin3pct = (int) round((int)$existing->harga_provider * 0.03);
                    $isDefaultMargin   = ($oldMargin === 0 || $oldMargin === $defaultMargin3pct);

                    // Harga jual baru: gunakan margin lama (preserve custom margin)
                    $newHargaJual = $isDefaultMargin
                        ? $hargaProvider + (int) round($hargaProvider * 0.03)
                        : $hargaProvider + $oldMargin;

                    $updateData = [
                        'brand'             => $brand, // Update brand in case it was split
                        'kategori'          => $category,
                        'harga_provider'    => $hargaProvider,
                        'nama'              => $productName,
                        'tipe'              => $item['type'] ?? $existing->tipe,
                        'logo'              => $item['icon_url'] ?? $existing->logo,
                        'descripsi'         => $item['desc'] ?? $existing->descripsi,
                        'last_synced_at'    => $now,
                        'digiflazz_status'  => $isSupplierActive ? 'aktif' : 'tidak_aktif',
                    ];

                    // Hanya update harga jual jika margin masih default (tidak di-custom admin)
                    if ($isDefaultMargin) {
                        $updateData['harga_jual']       = $newHargaJual;
                        $updateData['harga_basic']      = $newHargaJual;
                        $updateData['harga_gold']       = (int) ($newHargaJual * 0.98);
                        $updateData['harga_platinum']   = (int) ($newHargaJual * 0.96);
                        $updateData['keuntungan']       = (int) round($hargaProvider * 0.03);
                        $updateData['keuntungan_basic'] = (int) round($hargaProvider * 0.03);
                        $updateData['keuntungan_gold']  = (int) ($newHargaJual * 0.02);
                        $updateData['keuntungan_platinum'] = (int) ($newHargaJual * 0.04);
                    }

                    // Handle status berdasarkan supplier
                    if (!$isSupplierActive) {
                        // Supplier bermasalah → nonaktifkan produk
                        if ($existing->status !== 'Tidak Aktif') {
                            $updateData['status'] = 'Tidak Aktif';
                            $deactivated++;
                        } else {
                            $updated++;
                        }
                    } else {
                        // Supplier OK → aktifkan kembali jika sebelumnya dinonaktifkan oleh sistem (bukan manual admin)
                        if ($existing->status === 'Tidak Aktif' && $existing->digiflazz_status === 'tidak_aktif') {
                            $updateData['status'] = 'Aktif';
                            $reactivated++;
                        } else {
                            $updated++;
                        }
                    }

                    $existing->update($updateData);
                } else {
                    // -- Buat produk baru --
                    // Hanya buat produk baru jika supplier aktif
                    if (!$isSupplierActive) {
                        $skipped++;
                        if (!$isAuto) $bar->advance();
                        continue;
                    }

                    $margin    = (int) round($hargaProvider * 0.03);
                    $hargaJual = $hargaProvider + $margin;

                    Product::create([
                        'nama'                 => $item['product_name'],
                        'brand'                => $brand,
                        'kategori'             => $category,
                        'tipe'                 => $item['type'] ?? null,
                        'harga_provider'       => $hargaProvider,
                        'harga_jual'           => $hargaJual,
                        'harga_basic'          => $hargaJual,
                        'harga_gold'           => (int) ($hargaJual * 0.98),
                        'harga_platinum'       => (int) ($hargaJual * 0.96),
                        'keuntungan'           => $margin,
                        'keuntungan_basic'     => $margin,
                        'keuntungan_gold'      => (int) ($hargaJual * 0.02),
                        'keuntungan_platinum'  => (int) ($hargaJual * 0.04),
                        'kode_produk'          => $sku,
                        'status'               => 'Aktif',
                        'digiflazz_status'     => 'aktif',
                        'provider'             => 'Digiflazz',
                        'logo'                 => $item['icon_url'] ?? '',
                        'descripsi'            => $item['desc'] ?? null,
                        'sts_flash_sale'       => 'Tidak',
                        'persen_diskon'        => 0,
                        'harga_fs'             => 0,
                        'harga_fs_basic'       => 0,
                        'harga_fs_gold'        => 0,
                        'harga_fs_platinum'    => 0,
                        'quantity'             => false,
                        'quantity_number'      => 0,
                        'last_synced_at'       => $now,
                    ]);

                    $created++;
                }
            } catch (\Exception $e) {
                Log::error("SyncDigiflazz error for SKU {$sku}: " . $e->getMessage());
                $skipped++;
            }

            if (!$isAuto) {
                $bar->advance();
            }
        }

        // Simpan metadata sync ke cache agar bisa ditampilkan di dashboard
        $syncMeta = [
            'synced_at'   => $now->toIso8601String(),
            'total'       => count($digiflazzSkus),
            'created'     => $created,
            'updated'     => $updated,
            'deactivated' => $deactivated,
            'reactivated' => $reactivated,
            'skipped'     => $skipped,
            'active_count'   => Product::where('provider', 'Digiflazz')->where('digiflazz_status', 'aktif')->count(),
            'inactive_count' => Product::where('provider', 'Digiflazz')->where('digiflazz_status', 'tidak_aktif')->count(),
        ];

        Cache::put('digiflazz_last_sync', $syncMeta, now()->addHours(24));
        Log::info('SyncDigiflazz selesai', $syncMeta);

        if (!$isAuto) {
            $bar->finish();
            $this->newLine(2);
            $this->info("🎉 Sinkronisasi selesai!");
            $this->table(
                ['Status', 'Jumlah'],
                [
                    ['✅ Dibuat', $created],
                    ['🔄 Diperbarui', $updated],
                    ['🔴 Dinonaktifkan (supplier bermasalah)', $deactivated],
                    ['🟢 Diaktifkan kembali (supplier pulih)', $reactivated],
                    ['⏭️  Dilewati / Error', $skipped],
                ]
            );
        }

        return self::SUCCESS;
    }
}
