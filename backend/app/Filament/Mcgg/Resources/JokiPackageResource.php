<?php

namespace App\Filament\Mcgg\Resources;

use App\Filament\Mcgg\Resources\JokiPackageResource\Pages;
use App\Models\JokiPackage;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms;
use Filament\Schemas\Schema;
use Filament\Resources\Resource;
use Filament\Support\Icons\Heroicon;
use Filament\Tables;
use Filament\Tables\Table;

class JokiPackageResource extends Resource
{
    protected static ?string $model = JokiPackage::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedPuzzlePiece;
    protected static ?string $navigationLabel = 'Paket Joki';
    protected static ?string $modelLabel = 'Paket Joki';
    protected static ?string $pluralModelLabel = 'Paket Joki';
    protected static ?int $navigationSort = 1;

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            \Filament\Schemas\Components\Section::make('Informasi Paket')
                ->components([
                    Forms\Components\TextInput::make('game')
                        ->default('Magic Chess: Go Go')
                        ->required()
                        ->label('Game'),

                    Forms\Components\Select::make('tipe')
                        ->options([
                            'Rank'    => 'Joki Rank / Bintang',
                            'Pass'    => 'Joki Season Pass',
                            'Winrate' => 'Joki Winrate',
                            'Lainnya' => 'Lainnya',
                        ])
                        ->required()
                        ->label('Tipe Joki'),

                    Forms\Components\TextInput::make('nama_paket')
                        ->required()
                        ->label('Nama Paket')
                        ->placeholder('Contoh: Rookie → Grandmaster')
                        ->columnSpanFull(),

                    Forms\Components\Textarea::make('deskripsi')
                        ->rows(3)
                        ->label('Deskripsi / Highlight')
                        ->columnSpanFull(),
                ])->columns(2),

            \Filament\Schemas\Components\Section::make('Detail Rank (Jika Tipe Rank)')
                ->components([
                    Forms\Components\TextInput::make('dari_rank')
                        ->label('Dari Rank')
                        ->placeholder('Contoh: Rookie'),

                    Forms\Components\TextInput::make('ke_rank')
                        ->label('Ke Rank')
                        ->placeholder('Contoh: Grandmaster'),

                    Forms\Components\TextInput::make('jumlah_bintang')
                        ->numeric()
                        ->label('Jumlah Bintang'),

                    Forms\Components\TextInput::make('estimasi_hari')
                        ->numeric()
                        ->default(1)
                        ->label('Estimasi (Hari)')
                        ->suffix('hari'),
                ])->columns(2),

            \Filament\Schemas\Components\Section::make('Harga')
                ->components([
                    Forms\Components\TextInput::make('harga')
                        ->numeric()
                        ->required()
                        ->prefix('Rp')
                        ->label('Harga Normal'),

                    Forms\Components\TextInput::make('harga_basic')
                        ->numeric()
                        ->prefix('Rp')
                        ->label('Harga Reseller Basic'),

                    Forms\Components\TextInput::make('harga_gold')
                        ->numeric()
                        ->prefix('Rp')
                        ->label('Harga Reseller Gold'),

                    Forms\Components\TextInput::make('harga_platinum')
                        ->numeric()
                        ->prefix('Rp')
                        ->label('Harga Reseller Platinum'),
                ])->columns(2),

            \Filament\Schemas\Components\Section::make('Pengaturan')
                ->components([
                    Forms\Components\TextInput::make('urutan')
                        ->numeric()
                        ->default(0)
                        ->label('Urutan Tampil'),

                    Forms\Components\Toggle::make('is_active')
                        ->default(true)
                        ->label('Aktif / Tampilkan'),
                ])->columns(2),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('tipe')
                    ->badge()
                    ->color(fn (string $state): string => match($state) {
                        'Rank'    => 'primary',
                        'Pass'    => 'success',
                        'Winrate' => 'warning',
                        default   => 'gray',
                    })
                    ->label('Tipe'),

                Tables\Columns\TextColumn::make('nama_paket')
                    ->searchable()
                    ->label('Nama Paket'),

                Tables\Columns\TextColumn::make('dari_rank')
                    ->label('Dari'),

                Tables\Columns\TextColumn::make('ke_rank')
                    ->label('Ke'),

                Tables\Columns\TextColumn::make('jumlah_bintang')
                    ->suffix(' ⭐')
                    ->label('Bintang'),

                Tables\Columns\TextColumn::make('harga')
                    ->money('IDR')
                    ->label('Harga'),

                Tables\Columns\TextColumn::make('estimasi_hari')
                    ->suffix(' hari')
                    ->label('Estimasi'),

                Tables\Columns\ToggleColumn::make('is_active')
                    ->label('Aktif'),

                Tables\Columns\TextColumn::make('urutan')
                    ->label('Urutan')
                    ->sortable(),
            ])
            ->defaultSort('urutan')
            ->filters([
                Tables\Filters\SelectFilter::make('tipe')
                    ->options([
                        'Rank'    => 'Rank',
                        'Pass'    => 'Pass',
                        'Winrate' => 'Winrate',
                        'Lainnya' => 'Lainnya',
                    ]),
            ])
            ->recordActions([
                EditAction::make(),
                DeleteAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index'  => Pages\ListJokiPackages::route('/'),
            'create' => Pages\CreateJokiPackage::route('/create'),
            'edit'   => Pages\EditJokiPackage::route('/{record}/edit'),
        ];
    }
}
