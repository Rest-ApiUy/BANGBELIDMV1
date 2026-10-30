<?php

namespace App\Filament\Resources\Games\Schemas;

use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Schema;

class GameForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('nama')
                    ->required(),
                TextInput::make('sub_nama'),
                TextInput::make('brand'),
                TextInput::make('slug')
                    ->required(),
                TextInput::make('kategori'),

                \Filament\Forms\Components\Select::make('tipe_target')
                    ->label('Tipe Input ID (Target)')
                    ->options([
                        'text' => 'Nomor & Huruf (Text)',
                        'number' => 'Nomor Saja (Angka)',
                    ])
                    ->default('text'),
                \Filament\Forms\Components\FileUpload::make('gambar')
                    ->image()
                    ->disk('public')
                    ->directory('games'),
                \Filament\Forms\Components\FileUpload::make('banner')
                    ->image()
                    ->disk('public')
                    ->directory('games'),
                Textarea::make('deskripsi')
                    ->columnSpanFull(),
                Textarea::make('informasi')
                    ->columnSpanFull(),
                Textarea::make('panduan')
                    ->columnSpanFull(),
                Toggle::make('status')
                    ->label('Tampil di Web')
                    ->default(true),
                Toggle::make('validasi_status')
                    ->required(),
                TextInput::make('validasi_kode'),
            ]);
    }
}
