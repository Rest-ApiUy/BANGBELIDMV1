<?php

namespace App\Filament\Mcgg\Widgets;

use App\Models\JokiOrder;
use Filament\Widgets\ChartWidget;

class JokiOrderChartWidget extends ChartWidget
{
    protected static ?int $sort = 2;

    protected ?string $heading = 'Grafik Order Joki (30 Hari Terakhir)';

    // Tidak pakai pollingInterval agar tidak bentrok dengan trait
    // Gunakan refresh manual jika diperlukan

    protected function getData(): array
    {
        $labels = [];
        $dataOrder = [];
        $dataRevenue = [];

        for ($i = 29; $i >= 0; $i--) {
            $date = now()->subDays($i);
            $labels[] = $date->format('d/m');

            $count = JokiOrder::whereDate('created_at', $date->toDateString())->count();
            $revenue = (float) JokiOrder::where('status_pembayaran', 'Paid')
                ->whereDate('created_at', $date->toDateString())
                ->sum('keuntungan');

            $dataOrder[] = $count;
            $dataRevenue[] = round($revenue / 1000, 1);
        }

        return [
            'datasets' => [
                [
                    'label'           => 'Jumlah Order',
                    'data'            => $dataOrder,
                    'borderColor'     => '#7C5DFA',
                    'backgroundColor' => 'rgba(124, 93, 250, 0.15)',
                    'fill'            => true,
                    'tension'         => 0.4,
                ],
                [
                    'label'           => 'Revenue (Rp 000)',
                    'data'            => $dataRevenue,
                    'borderColor'     => '#F59E0B',
                    'backgroundColor' => 'rgba(245, 158, 11, 0.08)',
                    'fill'            => false,
                    'tension'         => 0.4,
                ],
            ],
            'labels' => $labels,
        ];
    }

    protected function getType(): string
    {
        return 'line';
    }
}
