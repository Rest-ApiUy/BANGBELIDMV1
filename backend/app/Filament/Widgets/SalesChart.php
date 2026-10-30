<?php

namespace App\Filament\Widgets;

use Filament\Widgets\ChartWidget;

class SalesChart extends ChartWidget
{
    protected ?string $heading = 'Grafik Penjualan (7 Hari Terakhir)';
    protected static ?int $sort = 2;
    protected int | string | array $columnSpan = [
        'default' => 'full',
        'md'      => 1,
        'xl'      => 1,
    ];

    protected function getData(): array
    {
        $data = collect();
        $labels = [];
        
        for ($i = 6; $i >= 0; $i--) {
            $date = \Carbon\Carbon::today()->subDays($i);
            $labels[] = $date->format('d M');
            
            $revenue = \App\Models\Order::whereDate('created_at', $date)
                                ->where('status_pembayaran', 'Paid')
                                ->where('status_pembelian', 'Sukses')
                                ->sum('total_pembayaran');
                                
            $profit = \App\Models\Order::whereDate('created_at', $date)
                                ->where('status_pembayaran', 'Paid')
                                ->where('status_pembelian', 'Sukses')
                                ->sum('keuntungan');
                                
            $data->push([
                'revenue' => $revenue,
                'profit' => $profit
            ]);
        }

        return [
            'datasets' => [
                [
                    'label' => 'Total Pendapatan',
                    'data' => $data->pluck('revenue')->toArray(),
                    'borderColor' => '#00e5ff',
                    'backgroundColor' => 'rgba(0, 229, 255, 0.08)',
                    'fill' => true,
                    'tension' => 0.4,
                ],
                [
                    'label' => 'Total Profit',
                    'data' => $data->pluck('profit')->toArray(),
                    'borderColor' => '#10b981',
                    'backgroundColor' => 'rgba(16, 185, 129, 0.08)',
                    'fill' => true,
                    'tension' => 0.4,
                ],
            ],
            'labels' => $labels,
        ];
    }

    protected function getType(): string
    {
        return 'line';
    }

    protected function getOptions(): array
    {
        return [
            'maintainAspectRatio' => true,
            'aspectRatio'         => 1.8,
        ];
    }
}
