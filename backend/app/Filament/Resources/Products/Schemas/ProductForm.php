<?php

namespace App\Filament\Resources\Products\Schemas;

use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Schemas\Schema;

class ProductForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('nama')
                    ->required(),
                TextInput::make('brand'),
                TextInput::make('kategori'),
                TextInput::make('tipe'),
                TextInput::make('harga_provider')
                    ->required()
                    ->numeric()
                    ->default(0),
                TextInput::make('harga_jual')
                    ->required()
                    ->numeric()
                    ->default(0),
                TextInput::make('harga_basic')
                    ->required()
                    ->numeric()
                    ->default(0),
                TextInput::make('harga_gold')
                    ->required()
                    ->numeric()
                    ->default(0),
                TextInput::make('harga_platinum')
                    ->required()
                    ->numeric()
                    ->default(0),
                TextInput::make('keuntungan')
                    ->required()
                    ->numeric()
                    ->default(0),
                TextInput::make('keuntungan_basic')
                    ->required()
                    ->numeric()
                    ->default(0),
                TextInput::make('keuntungan_gold')
                    ->required()
                    ->numeric()
                    ->default(0),
                TextInput::make('keuntungan_platinum')
                    ->required()
                    ->numeric()
                    ->default(0),
                TextInput::make('kode_produk')
                    ->required(),
                TextInput::make('status')
                    ->required()
                    ->default('Aktif'),
                TextInput::make('provider'),
                TextInput::make('logo'),
                TextInput::make('quantity')
                    ->required()
                    ->numeric()
                    ->default(0),
                TextInput::make('quantity_number')
                    ->required()
                    ->numeric()
                    ->default(0),
                TextInput::make('sts_flash_sale')
                    ->required()
                    ->default('Tidak'),
                TextInput::make('persen_diskon')
                    ->required()
                    ->numeric()
                    ->default(0),
                TextInput::make('harga_fs')
                    ->required()
                    ->numeric()
                    ->default(0),
                TextInput::make('harga_fs_basic')
                    ->required()
                    ->numeric()
                    ->default(0),
                TextInput::make('harga_fs_gold')
                    ->required()
                    ->numeric()
                    ->default(0),
                TextInput::make('harga_fs_platinum')
                    ->required()
                    ->numeric()
                    ->default(0),
                DateTimePicker::make('waktu_akhir_fs'),
                Textarea::make('descripsi')
                    ->columnSpanFull(),
            ]);
    }
}
