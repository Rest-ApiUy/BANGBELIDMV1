<?php

namespace App\Filament\Resources\Games\Tables;

use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Table;

class GamesTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->columns([
                ToggleColumn::make('status')
                    ->label('Tampil di Web'),
                ToggleColumn::make('validasi_status')
                    ->label('Validasi Status'),
                TextColumn::make('nama'),
                TextColumn::make('sub_nama'),
                TextColumn::make('brand'),
                TextColumn::make('slug'),
                TextColumn::make('kategori'),

                TextColumn::make('tipe_target'),
                TextColumn::make('gambar'),
                TextColumn::make('banner'),
                TextColumn::make('validasi_kode'),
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
