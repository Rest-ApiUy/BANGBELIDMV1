<?php

namespace App\Filament\Resources\PaymentMethods\Tables;

use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;

class PaymentMethodsTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('nama')
                    ->label('Nama')
                    ->sortable(),
                TextColumn::make('kode')
                    ->label('Kode')
                    ->badge()
                    ->copyable(),
                TextColumn::make('kategori')
                    ->label('Kategori')
                    ->badge()
                    ->sortable(),
                TextColumn::make('provider')
                    ->label('Provider')
                    ->sortable(),
                ImageColumn::make('gambar')
                    ->label('Gambar')
                    ->circular(),
                ToggleColumn::make('web_manage')
                    ->label('Web'),
                TextColumn::make('created_at')
                    ->label('Dibuat')
                    ->dateTime('d M Y, H:i')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                SelectFilter::make('kategori')
                    ->options([
                        'e-wallet' => 'E-Wallet',
                        'bank-transfer' => 'Bank Transfer',
                        'virtual-account' => 'Virtual Account',
                        'retail' => 'Retail',
                        'pulsa' => 'Pulsa',
                    ]),
                TernaryFilter::make('web_manage')
                    ->label('Tampil di Web'),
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
