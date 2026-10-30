<?php

namespace App\Filament\Resources\Orders\Schemas;

use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Schemas\Schema;

class OrderForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('user_id')
                    ->numeric(),
                TextInput::make('order_id')
                    ->required(),
                TextInput::make('trx_id'),
                TextInput::make('games'),
                TextInput::make('produk'),
                TextInput::make('kode_produk'),
                TextInput::make('uid'),
                TextInput::make('server'),
                TextInput::make('nama_target'),
                TextInput::make('harga_provider')
                    ->required()
                    ->numeric()
                    ->default(0),
                TextInput::make('harga_jual')
                    ->required()
                    ->numeric()
                    ->default(0),
                TextInput::make('keuntungan')
                    ->required()
                    ->numeric()
                    ->default(0),
                TextInput::make('fee')
                    ->required()
                    ->numeric()
                    ->default(0),
                TextInput::make('promo'),
                TextInput::make('total_pembayaran')
                    ->required()
                    ->numeric()
                    ->default(0),
                TextInput::make('provider'),
                TextInput::make('metode_pembayaran'),
                TextInput::make('metode_kode'),
                Textarea::make('kode_pembayaran')
                    ->columnSpanFull(),
                TextInput::make('status_pembayaran')
                    ->required()
                    ->default('Unpaid'),
                DateTimePicker::make('batas_pembayaran'),
                Textarea::make('cara_bayar')
                    ->columnSpanFull(),
                TextInput::make('status_pembelian')
                    ->required()
                    ->default('Pending'),
                TextInput::make('status_refund')
                    ->required()
                    ->default('Tidak'),
                Textarea::make('note')
                    ->columnSpanFull(),
                TextInput::make('nomor_whatsapp'),
            ]);
    }
}
