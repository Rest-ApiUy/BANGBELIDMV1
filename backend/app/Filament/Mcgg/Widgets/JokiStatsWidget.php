<?php

namespace App\Filament\Mcgg\Widgets;

use App\Models\JokiOrder;
use App\Models\User;
use Filament\Widgets\StatsOverviewWidget as BaseWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;
use Illuminate\Support\Facades\DB;

class JokiStatsWidget extends BaseWidget
{
    protected static ?int $sort = 1;

    protected ?string $pollingInterval = '30s';

    protected function getStats(): array
    {
        $today = now()->toDateString();
        $thisMonth = now()->format('Y-m');

        $orderHariIni = JokiOrder::whereDate('created_at', $today)->count();

        $orderUnpaid = JokiOrder::where('status_pembayaran', 'Unpaid')
            ->where('batas_pembayaran', '>', now())
            ->count();

        $orderPending = JokiOrder::where('status_pembayaran', 'Paid')
            ->where('status_pembelian', 'Pending')
            ->count();

        $orderProses = JokiOrder::where('status_pembelian', 'Proses')->count();

        $orderSuksesMonth = JokiOrder::where('status_pembelian', 'Sukses')
            ->whereRaw("DATE_FORMAT(completed_at, '%Y-%m') = ?", [$thisMonth])
            ->count();

        $revenueMonth = JokiOrder::where('status_pembayaran', 'Paid')
            ->whereRaw("DATE_FORMAT(created_at, '%Y-%m') = ?", [$thisMonth])
            ->sum('keuntungan');

        $topWorker = JokiOrder::where('status_pembelian', 'Sukses')
            ->whereRaw("DATE_FORMAT(completed_at, '%Y-%m') = ?", [$thisMonth])
            ->whereNotNull('worker_id')
            ->select('worker_id', DB::raw('count(*) as total'))
            ->groupBy('worker_id')
            ->orderByDesc('total')
            ->with('worker:id,nama')
            ->first();

        $topWorkerText = $topWorker
            ? ($topWorker->worker?->nama ?? 'N/A') . ' (' . $topWorker->total . ' order)'
            : 'Belum ada data';

        // Sparkline: trend 7 hari terakhir
        $orderTrend = [];
        $revenueTrend = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = now()->subDays($i)->toDateString();
            $orderTrend[] = JokiOrder::whereDate('created_at', $date)->count();
            $revenueTrend[] = (float) JokiOrder::where('status_pembayaran', 'Paid')
                ->whereDate('created_at', $date)
                ->sum('keuntungan');
        }

        return [
            Stat::make('Order Hari Ini', $orderHariIni)
                ->description('Total pesanan masuk hari ini')
                ->descriptionIcon('heroicon-o-shopping-bag')
                ->color('primary')
                ->chart($orderTrend),

            Stat::make('Menunggu Konfirmasi', $orderUnpaid)
                ->description('Order belum dibayar (QRIS/Gateway)')
                ->descriptionIcon('heroicon-o-clock')
                ->color($orderUnpaid > 0 ? 'warning' : 'success'),

            Stat::make('Menunggu Assign Worker', $orderPending)
                ->description('Order Paid, belum ada worker')
                ->descriptionIcon('heroicon-o-user-plus')
                ->color($orderPending > 0 ? 'danger' : 'success'),

            Stat::make('Sedang Dikerjakan', $orderProses)
                ->description('Order dalam pengerjaan')
                ->descriptionIcon('heroicon-o-play-circle')
                ->color('info'),

            Stat::make('Selesai Bulan Ini', $orderSuksesMonth)
                ->description('Order sukses ' . now()->format('F Y'))
                ->descriptionIcon('heroicon-o-check-badge')
                ->color('success'),

            Stat::make('Revenue Bulan Ini', 'Rp ' . number_format($revenueMonth, 0, ',', '.'))
                ->description('Total keuntungan order Paid')
                ->descriptionIcon('heroicon-o-banknotes')
                ->color('success')
                ->chart($revenueTrend),

            Stat::make('Worker Terbaik Bulan Ini', $topWorkerText)
                ->description('Berdasarkan order sukses')
                ->descriptionIcon('heroicon-o-trophy')
                ->color('warning'),
        ];
    }
}
