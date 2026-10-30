<?php

namespace App\Filament\Widgets;

use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;
use App\Models\Order;
use App\Models\User;

class StatsOverview extends StatsOverviewWidget
{
    protected static ?int $sort = 1;
    protected ?string $pollingInterval = '15s';
    protected int|string|array $columnSpan = 'full';
    protected int|array|null $columns = [
        'default' => 1,
        'sm' => 2,
        'lg' => 3,
        'xl' => 3,
    ];

    protected function getStats(): array
    {
        $totalPendapatan = Order::where('status_pembayaran', 'Paid')
                                ->where('status_pembelian', 'Sukses')
                                ->sum('total_pembayaran');

        $totalKeuntungan = Order::where('status_pembayaran', 'Paid')
                                ->where('status_pembelian', 'Sukses')
                                ->sum('keuntungan');

        $totalSukses  = Order::where('status_pembelian', 'Sukses')->count();
        $totalPending = Order::whereIn('status_pembelian', ['Pending', 'Proses'])->count();
        $totalGagal   = Order::where('status_pembelian', 'Gagal')->count();
        $totalUsers   = User::count();

        $pendapatanMingguIni = Order::where('status_pembayaran', 'Paid')
            ->where('status_pembelian', 'Sukses')
            ->where('created_at', '>=', now()->subDays(7))
            ->sum('total_pembayaran');

        $pendapatanMingguLalu = Order::where('status_pembayaran', 'Paid')
            ->where('status_pembelian', 'Sukses')
            ->whereBetween('created_at', [now()->subDays(14), now()->subDays(7)])
            ->sum('total_pembayaran');

        $trendUp          = $pendapatanMingguIni >= $pendapatanMingguLalu;
        $trendPct         = $pendapatanMingguLalu > 0
            ? round((($pendapatanMingguIni - $pendapatanMingguLalu) / $pendapatanMingguLalu) * 100, 1)
            : 0;
        $trendDescription = $trendUp
            ? ($trendPct > 0 ? "+{$trendPct}% dari minggu lalu" : 'Stabil dari minggu lalu')
            : "{$trendPct}% dari minggu lalu";

        return [
            // ── KPI Baris 1 (3 kolom) ────────────────────────────────
            Stat::make('Total Penjualan', 'Rp ' . number_format($totalPendapatan, 0, ',', '.'))
                ->description($trendDescription)
                ->descriptionIcon($trendUp ? 'heroicon-m-arrow-trending-up' : 'heroicon-m-arrow-trending-down')
                ->color($trendUp ? 'success' : 'danger')
                ->chart([$pendapatanMingguLalu / 1000, $pendapatanMingguIni / 1000]),

            Stat::make('Profit Bersih', 'Rp ' . number_format($totalKeuntungan, 0, ',', '.'))
                ->description('Margin dari semua order sukses')
                ->descriptionIcon('heroicon-m-banknotes')
                ->color('primary'),

            Stat::make('Total Member', number_format($totalUsers))
                ->description('Pengguna terdaftar')
                ->descriptionIcon('heroicon-m-users')
                ->color('info'),

            // ── Status pesanan (3 kolom) ─────────────────────────────
            Stat::make('Order Sukses', number_format($totalSukses))
                ->description('Berhasil terproses')
                ->descriptionIcon('heroicon-m-check-badge')
                ->color('success'),

            Stat::make('Order Pending', number_format($totalPending))
                ->description('Menunggu / sedang diproses')
                ->descriptionIcon('heroicon-m-clock')
                ->color('warning'),

            Stat::make('Order Gagal', number_format($totalGagal))
                ->description('Dibatalkan / gagal')
                ->descriptionIcon('heroicon-m-x-circle')
                ->color('danger'),
        ];
    }
}
