<?php

namespace App\Filament\Mcgg\Widgets;

use App\Models\JokiOrder;
use App\Models\User;
use Filament\Tables;
use Filament\Tables\Table;
use Filament\Widgets\TableWidget as BaseWidget;
use Illuminate\Support\Facades\DB;

class WorkerLeaderboardWidget extends BaseWidget
{
    protected static ?int $sort = 3;

    protected int | string | array $columnSpan = 'full';

    public function table(Table $table): Table
    {
        $thisMonth = now()->format('Y-m');

        $query = User::whereIn('role', ['McGogoy Admin', 'Worker Joki'])
            ->withCount([
                'workerOrders as total_order_bulan_ini' => function ($q) use ($thisMonth) {
                    $q->where('status_pembelian', 'Sukses')
                      ->whereRaw("DATE_FORMAT(completed_at, '%Y-%m') = ?", [$thisMonth]);
                },
                'workerOrders as total_order_proses' => function ($q) {
                    $q->where('status_pembelian', 'Proses');
                },
            ])
            ->orderByDesc('total_order_bulan_ini');

        return $table
            ->query($query)
            ->heading('🏆 Leaderboard Worker — ' . now()->format('F Y'))
            ->columns([
                Tables\Columns\TextColumn::make('nama')
                    ->label('Nama Worker')
                    ->searchable(),

                Tables\Columns\TextColumn::make('role')
                    ->label('Role')
                    ->badge()
                    ->color(fn (string $state): string => match($state) {
                        'McGogoy Admin' => 'primary',
                        'Worker Joki'   => 'warning',
                        default         => 'gray',
                    }),

                Tables\Columns\TextColumn::make('total_order_bulan_ini')
                    ->label('Selesai Bulan Ini')
                    ->badge()
                    ->color('success'),

                Tables\Columns\TextColumn::make('total_order_proses')
                    ->label('Sedang Proses')
                    ->badge()
                    ->color('warning'),
            ])
            ->paginated(false);
    }
}
