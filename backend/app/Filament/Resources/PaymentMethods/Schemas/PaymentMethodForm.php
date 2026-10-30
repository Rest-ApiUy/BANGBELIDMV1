<?php

namespace App\Filament\Resources\PaymentMethods\Schemas;

use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Schema;

class PaymentMethodForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('nama')
                    ->label('Nama Metode')
                    ->required()
                    ->minLength(2)
                    ->maxLength(100),
                TextInput::make('kode')
                    ->label('Kode Metode')
                    ->required()
                    ->alphaDash()
                    ->maxLength(50)
                    ->unique(ignoreRecord: true)
                    ->placeholder('Contoh: QRIS'),
                Select::make('kategori')
                    ->label('Kategori')
                    ->options([
                        'e-wallet' => 'E-Wallet',
                        'bank-transfer' => 'Bank Transfer',
                        'virtual-account' => 'Virtual Account',
                        'retail' => 'Retail',
                        'pulsa' => 'Pulsa',
                    ])
                    ->searchable()
                    ->native(false),
                TextInput::make('provider')
                    ->label('Provider')
                    ->maxLength(100)
                    ->placeholder('Contoh: tripay'),
                FileUpload::make('gambar')
                    ->label('Gambar')
                    ->image()
                    ->directory('payment-methods'),
                Textarea::make('keterangan')
                    ->label('Keterangan')
                    ->rows(4)
                    ->columnSpanFull(),
                Toggle::make('web_manage')
                    ->label('Tampilkan di Web')
                    ->inline(false)
                    ->default(true)
                    ->required(),
            ]);
    }
}
