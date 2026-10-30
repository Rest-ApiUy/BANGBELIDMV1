<?php

namespace App\Filament\Widgets;

use Filament\Tables\Table;
use Filament\Widgets\TableWidget;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\BadgeColumn;
use Illuminate\Database\Eloquent\Builder;
use App\Models\Order;

class LatestOrders extends TableWidget
{
    protected int | string | array $columnSpan = 'full';
    protected static ?int $sort = 3;

    public function table(Table $table): Table
    {
        return $table
            ->query(fn (): Builder => Order::query()->latest()->limit(10))
            ->columns([
                TextColumn::make('order_id')
                    ->label('Invoice')
                    ->searchable()
                    ->copyable()
                    ->weight('bold'),
                TextColumn::make('nama_pembeli')
                    ->label('Pembeli')
                    ->limit(20),
                TextColumn::make('games')
                    ->label('Game')
                    ->badge(),
                TextColumn::make('produk')
                    ->label('Produk')
                    ->limit(20)
                    ->tooltip(function (TextColumn $column): ?string {
                        $state = $column->getState();
                        return strlen($state) > 20 ? $state : null;
                    }),
                TextColumn::make('uid')
                    ->label('ID Tujuan'),
                TextColumn::make('total_pembayaran')
                    ->label('Total')
                    ->money('IDR', locale: 'id'),
                TextColumn::make('status_pembayaran')
                    ->label('Pembayaran')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'Paid' => 'success',
                        'Unpaid' => 'warning',
                        'Canceled' => 'danger',
                        default => 'secondary',
                    }),
                TextColumn::make('status_pembelian')
                    ->label('Status')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'Sukses' => 'success',
                        'Pending', 'Proses' => 'warning',
                        'Gagal' => 'danger',
                        default => 'secondary',
                    }),
                TextColumn::make('created_at')
                    ->label('Tanggal')
                    ->dateTime('d M Y, H:i')
                    ->sortable(),
            ])
            ->paginated(false)
            ->defaultSort('created_at', 'desc');
    }
}
