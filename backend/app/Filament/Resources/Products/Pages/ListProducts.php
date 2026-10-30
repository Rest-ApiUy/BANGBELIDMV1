<?php

namespace App\Filament\Resources\Products\Pages;

use App\Filament\Resources\Products\ProductResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ListRecords;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Carbon;
use App\Models\Product;

class ListProducts extends ListRecords
{
    protected static string $resource = ProductResource::class;

    protected function getHeaderActions(): array
    {
        // Ambil info sync terakhir dari cache
        $lastSync    = Cache::get('digiflazz_last_sync');
        $inactiveCount = Product::where('provider', 'Digiflazz')
            ->where('digiflazz_status', 'tidak_aktif')
            ->count();

        // Label tombol sync
        $syncLabel = '🔄 Sync Digiflazz';
        if ($lastSync) {
            $syncedAt  = Carbon::parse($lastSync['synced_at']);
            $diffMins  = $syncedAt->diffInMinutes(now());
            $diffLabel = $diffMins < 1 ? 'baru saja' : "{$diffMins} menit lalu";
            $syncLabel = "🔄 Sync Digiflazz (terakhir: {$diffLabel})";
        }

        $modalDesc = 'Proses ini akan menarik daftar harga terbaru dari Digiflazz dan memperbarui/menambahkan produk ke database.';
        if ($inactiveCount > 0) {
            $modalDesc .= " ⚠️ Saat ini ada {$inactiveCount} produk yang dinonaktifkan karena supplier bermasalah — akan diaktifkan kembali jika supplier sudah OK.";
        }

        return [
            \Filament\Actions\Action::make('syncDigiflazz')
                ->label($syncLabel)
                ->icon('heroicon-o-arrow-path')
                ->color($inactiveCount > 0 ? 'danger' : 'success')
                ->badge($inactiveCount > 0 ? "⚠️ {$inactiveCount} bermasalah" : null)
                ->requiresConfirmation()
                ->modalHeading('Sinkronisasi Produk Digiflazz')
                ->modalDescription($modalDesc)
                ->action(function () {
                    $exitCode = Artisan::call('digiflazz:sync-products');
                    $output   = Artisan::output();

                    // Refresh info setelah sync
                    $newInactiveCount = Product::where('provider', 'Digiflazz')
                        ->where('digiflazz_status', 'tidak_aktif')
                        ->count();

                    if ($exitCode === 0) {
                        $body = 'Produk berhasil disinkronkan dengan Digiflazz.';
                        if ($newInactiveCount > 0) {
                            $body .= " ⚠️ {$newInactiveCount} produk dinonaktifkan karena supplier bermasalah.";
                        }

                        \Filament\Notifications\Notification::make()
                            ->title('✅ Sinkronisasi Selesai')
                            ->body($body)
                            ->success()
                            ->send();
                    } else {
                        \Filament\Notifications\Notification::make()
                            ->title('❌ Sinkronisasi Gagal')
                            ->body("Pesan Error:\n" . substr($output, 0, 300))
                            ->danger()
                            ->send();
                    }
                }),
            CreateAction::make(),
        ];
    }
}

