<?php

namespace App\Filament\Widgets;

use Filament\Widgets\ChartWidget;
use App\Models\Order;
use Carbon\Carbon;

class TopGamesChart extends ChartWidget
{
    protected ?string $heading = 'Top 5 Game Terlaris';
    protected static ?int $sort = 2;
    protected int | string | array $columnSpan = [
        'default' => 'full',
        'md'      => 1,
        'xl'      => 1,
    ];

    protected function getData(): array
    {
        $topGames = Order::selectRaw('games, COUNT(*) as total_orders, SUM(total_pembayaran) as total_revenue')
            ->groupBy('games')
            ->orderByDesc('total_orders')
            ->limit(5)
            ->get();

        $labels = $topGames->pluck('games')->toArray();
        $counts = $topGames->pluck('total_orders')->toArray();

        return [
            'datasets' => [
                [
                    'label' => 'Jumlah Pesanan',
                    'data'  => $counts,
                    'backgroundColor' => [
                        '#00e5ff',
                        '#6366f1',
                        '#10b981',
                        '#f59e0b',
                        '#ef4444',
                    ],
                    'borderWidth' => 0,
                ],
            ],
            'labels' => $labels,
        ];
    }

    protected function getType(): string
    {
        return 'doughnut';
    }

    protected function getOptions(): array
    {
        return [
            'maintainAspectRatio' => true,
            'aspectRatio'         => 1.8,
            'plugins' => [
                'legend' => [
                    'position' => 'right',
                    'labels'   => [
                        'boxWidth' => 12,
                        'padding'  => 10,
                    ],
                ],
            ],
        ];
    }
}
