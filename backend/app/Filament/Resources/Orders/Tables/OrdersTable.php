<?php

namespace App\Filament\Resources\Orders\Tables;

use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class OrdersTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('user_id')
                    ->numeric()
                    ->sortable(),
                TextColumn::make('order_id'),
                TextColumn::make('trx_id'),
                TextColumn::make('games'),
                TextColumn::make('produk'),
                TextColumn::make('kode_produk'),
                TextColumn::make('uid'),
                TextColumn::make('server'),
                TextColumn::make('nama_target'),
                TextColumn::make('harga_provider')
                    ->numeric()
                    ->sortable(),
                TextColumn::make('harga_jual')
                    ->numeric()
                    ->sortable(),
                TextColumn::make('keuntungan')
                    ->numeric()
                    ->sortable(),
                TextColumn::make('fee')
                    ->numeric()
                    ->sortable(),
                TextColumn::make('promo'),
                TextColumn::make('total_pembayaran')
                    ->numeric()
                    ->sortable(),
                TextColumn::make('provider'),
                TextColumn::make('metode_pembayaran'),
                TextColumn::make('metode_kode'),
                TextColumn::make('status_pembayaran'),
                TextColumn::make('batas_pembayaran')
                    ->dateTime()
                    ->sortable(),
                TextColumn::make('status_pembelian'),
                TextColumn::make('status_refund'),
                TextColumn::make('nomor_whatsapp'),
                TextColumn::make('created_at')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('updated_at')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                //
            ])
            ->recordActions([
                EditAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ]);
    }
}
