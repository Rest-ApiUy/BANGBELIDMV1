<?php

namespace App\Filament\Resources\Products\Tables;

use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;

class ProductsTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->striped()
            ->columns([
                // ── Identitas produk ───────────────────────
                ImageColumn::make('logo')
                    ->label('')
                    ->circular()
                    ->size(36)
                    ->defaultImageUrl(fn () => 'https://ui-avatars.com/api/?name=P&background=6366F1&color=fff&size=36'),

                TextColumn::make('nama')
                    ->label('Nama Produk')
                    ->searchable()
                    ->sortable()
                    ->weight(\Filament\Support\Enums\FontWeight::SemiBold)
                    ->color(\Filament\Support\Colors\Color::Slate)
                    ->description(fn ($record) => $record->kode_produk ?? ''),

                TextColumn::make('kategori')
                    ->label('Kategori')
                    ->searchable()
                    ->badge()
                    ->color(fn (string $state): string => match (true) {
                        str_contains(strtolower($state), 'game')   => 'primary',
                        str_contains(strtolower($state), 'pulsa')  => 'info',
                        str_contains(strtolower($state), 'token')  => 'warning',
                        str_contains(strtolower($state), 'data')   => 'success',
                        default                                     => 'gray',
                    }),

                TextColumn::make('brand')
                    ->label('Brand')
                    ->searchable()
                    ->badge()
                    ->color('gray')
                    ->toggleable(),

                // ── Harga & Margin ─────────────────────────
                TextColumn::make('harga_jual')
                    ->label('Harga Jual')
                    ->money('IDR')
                    ->sortable()
                    ->alignRight()
                    ->fontFamily(\Filament\Support\Enums\FontFamily::Mono)
                    ->color(\Filament\Support\Colors\Color::Slate),

                TextColumn::make('keuntungan')
                    ->label('Margin')
                    ->money('IDR')
                    ->sortable()
                    ->alignRight()
                    ->fontFamily(\Filament\Support\Enums\FontFamily::Mono)
                    ->color('success'),

                // ── Status ────────────────────────────────
                TextColumn::make('status')
                    ->label('Status')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'Aktif'      => 'success',
                        'Tidak Aktif'=> 'danger',
                        default      => 'gray',
                    }),

                // ── Provider ──────────────────────────────
                TextColumn::make('provider')
                    ->label('Provider')
                    ->badge()
                    ->color('primary')
                    ->toggleable(isToggledHiddenByDefault: true),

                // ── Kolom tersembunyi (toggle) ─────────────
                TextColumn::make('harga_provider')
                    ->label('Harga Provider')
                    ->money('IDR')
                    ->sortable()
                    ->alignRight()
                    ->fontFamily(\Filament\Support\Enums\FontFamily::Mono)
                    ->toggleable(isToggledHiddenByDefault: true),

                TextColumn::make('tipe')
                    ->label('Tipe')
                    ->toggleable(isToggledHiddenByDefault: true),

                TextColumn::make('harga_basic')
                    ->label('Harga Basic')
                    ->money('IDR')
                    ->alignRight()
                    ->fontFamily(\Filament\Support\Enums\FontFamily::Mono)
                    ->toggleable(isToggledHiddenByDefault: true),

                TextColumn::make('harga_gold')
                    ->label('Harga Gold')
                    ->money('IDR')
                    ->alignRight()
                    ->fontFamily(\Filament\Support\Enums\FontFamily::Mono)
                    ->toggleable(isToggledHiddenByDefault: true),

                TextColumn::make('harga_platinum')
                    ->label('Harga Platinum')
                    ->money('IDR')
                    ->alignRight()
                    ->fontFamily(\Filament\Support\Enums\FontFamily::Mono)
                    ->toggleable(isToggledHiddenByDefault: true),

                TextColumn::make('keuntungan_basic')
                    ->label('Margin Basic')
                    ->money('IDR')
                    ->alignRight()
                    ->fontFamily(\Filament\Support\Enums\FontFamily::Mono)
                    ->toggleable(isToggledHiddenByDefault: true),

                TextColumn::make('keuntungan_gold')
                    ->label('Margin Gold')
                    ->money('IDR')
                    ->alignRight()
                    ->fontFamily(\Filament\Support\Enums\FontFamily::Mono)
                    ->toggleable(isToggledHiddenByDefault: true),

                TextColumn::make('keuntungan_platinum')
                    ->label('Margin Platinum')
                    ->money('IDR')
                    ->alignRight()
                    ->fontFamily(\Filament\Support\Enums\FontFamily::Mono)
                    ->toggleable(isToggledHiddenByDefault: true),

                TextColumn::make('quantity')
                    ->label('Stok')
                    ->numeric()
                    ->alignRight()
                    ->toggleable(isToggledHiddenByDefault: true),

                TextColumn::make('sts_flash_sale')
                    ->label('Flash Sale')
                    ->badge()
                    ->color(fn (string $state): string => $state === 'Ya' ? 'warning' : 'gray')
                    ->toggleable(isToggledHiddenByDefault: true),

                TextColumn::make('updated_at')
                    ->label('Diperbarui')
                    ->dateTime('d M Y, H:i')
                    ->sortable()
                    ->color(\Filament\Support\Colors\Color::Slate)
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                SelectFilter::make('status')
                    ->label('Status')
                    ->options([
                        'Aktif'       => 'Aktif',
                        'Tidak Aktif' => 'Tidak Aktif',
                    ]),
                SelectFilter::make('kategori')
                    ->label('Kategori')
                    ->searchable()
                    ->preload(),
                TernaryFilter::make('sts_flash_sale')
                    ->label('Flash Sale'),
            ])
            ->filtersFormColumns(3)
            ->recordActions([
                EditAction::make()->iconButton(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ])
            ->emptyStateIcon('heroicon-o-shopping-bag')
            ->emptyStateHeading('Belum ada produk')
            ->emptyStateDescription('Tambahkan produk pertama Anda untuk mulai berjualan.');
    }
}
