<?php

namespace App\Filament\Widgets;

use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Carbon;
use App\Models\Product;

class DigiflazzSyncWidget extends StatsOverviewWidget
{
    protected static ?int $sort = 0; // Tampil paling atas di dashboard

    protected ?string $pollingInterval = '30s'; // Auto-refresh setiap 30 detik

    protected int|string|array $columnSpan = 'full';
    
    protected int|array|null $columns = [
        'default' => 1,
        'sm' => 2,
        'lg' => 4,
    ];

    /**
     * Header actions: tombol trigger manual sync
     */
    protected function getHeaderActions(): array
    {
        return [
            \Filament\Actions\Action::make('manual_sync')
                ->label('🔄 Sync Sekarang')
                ->color('primary')
                ->size('sm')
                ->requiresConfirmation()
                ->modalHeading('Sinkronisasi Produk Digiflazz')
                ->modalDescription('Tarik data terbaru dari Digiflazz dan perbarui status produk. Produk yang supplier-nya bermasalah akan dinonaktifkan otomatis.')
                ->action(function () {
                    $exitCode = Artisan::call('digiflazz:sync-products --auto');

                    if ($exitCode === 0) {
                        \Filament\Notifications\Notification::make()
                            ->title('✅ Sinkronisasi Berhasil')
                            ->body('Data produk telah diperbarui dari Digiflazz.')
                            ->success()
                            ->send();
                    } else {
                        \Filament\Notifications\Notification::make()
                            ->title('❌ Sinkronisasi Gagal')
                            ->body('Terjadi kesalahan saat mengambil data dari Digiflazz. Cek log untuk detail.')
                            ->danger()
                            ->send();
                    }
                }),
        ];
    }

    protected function getStats(): array
    {
        // Ambil metadata sync terakhir dari cache
        $lastSync = Cache::get('digiflazz_last_sync');

        // Status sync
        if ($lastSync) {
            $syncedAt     = Carbon::parse($lastSync['synced_at']);
            $diffMins     = $syncedAt->diffInMinutes(now());
            $diffLabel    = $diffMins < 1
                ? 'baru saja'
                : ($diffMins < 60 ? "{$diffMins} menit lalu" : $syncedAt->diffForHumans());

            $deactivated  = $lastSync['deactivated'] ?? 0;
            $reactivated  = $lastSync['reactivated'] ?? 0;
            $syncLabel    = "⬇️ {$deactivated} dinonaktifkan  |  ⬆️ {$reactivated} diaktifkan kembali";
        } else {
            $diffLabel   = 'Belum pernah sync';
            $syncLabel   = 'Jalankan sync pertama kali';
            $deactivated = 0;
        }

        // Hitung dari DB
        $activeCount   = Product::where('provider', 'Digiflazz')
            ->where('digiflazz_status', 'aktif')
            ->count();

        $inactiveCount = Product::where('provider', 'Digiflazz')
            ->where('digiflazz_status', 'tidak_aktif')
            ->count();

        $totalDigiflazz = $activeCount + $inactiveCount;

        return [
            Stat::make('Status Sinkronisasi', $diffLabel)
                ->description('Auto-sync setiap 5 menit | ' . ($lastSync ? 'Sync berikutnya: ~' . (5 - ($syncedAt->diffInMinutes(now()) % 5)) . ' menit' : 'Belum ada data'))
                ->descriptionIcon('heroicon-m-arrow-path')
                ->color($lastSync ? 'success' : 'warning'),

            Stat::make('Produk Digiflazz Aktif', number_format($activeCount))
                ->description("Dari total {$totalDigiflazz} produk Digiflazz")
                ->descriptionIcon('heroicon-m-check-circle')
                ->color('success'),

            Stat::make('Produk Bermasalah (Supplier Down)', number_format($inactiveCount))
                ->description($deactivated > 0 ? "Terakhir: {$deactivated} produk dinonaktifkan" : 'Semua supplier OK')
                ->descriptionIcon('heroicon-m-exclamation-triangle')
                ->color($inactiveCount > 0 ? 'danger' : 'success'),

            Stat::make('Perubahan Terakhir', $lastSync ? $syncLabel : 'Belum ada data')
                ->description($lastSync ? "Sync ke-" . ($lastSync['total'] ?? 0) . " produk dari Digiflazz" : 'Tekan tombol Sync Sekarang')
                ->descriptionIcon('heroicon-m-clock')
                ->color('info'),
        ];
    }
}
