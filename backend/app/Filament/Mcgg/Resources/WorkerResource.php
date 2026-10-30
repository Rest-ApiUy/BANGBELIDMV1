<?php

namespace App\Filament\Mcgg\Resources;

use App\Filament\Mcgg\Resources\WorkerResource\Pages;
use App\Models\User;
use BackedEnum;
use Filament\Forms;
use Filament\Schemas\Schema;
use Filament\Resources\Resource;
use Filament\Support\Icons\Heroicon;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Support\Facades\Hash;

class WorkerResource extends Resource
{
    protected static ?string $model = User::class;
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedUsers;
    protected static ?string $navigationLabel = 'Tim Worker';
    protected static ?string $modelLabel = 'Worker';
    protected static ?string $pluralModelLabel = 'Tim Worker';
    protected static ?int $navigationSort = 3;

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            \Filament\Schemas\Components\Section::make('Data Worker')
                ->components([
                    Forms\Components\TextInput::make('nama')
                        ->required()
                        ->label('Nama Lengkap'),

                    Forms\Components\TextInput::make('email')
                        ->email()
                        ->required()
                        ->unique(ignoreRecord: true)
                        ->label('Email'),

                    Forms\Components\Select::make('role')
                        ->options([
                            'Worker Joki'   => 'Worker Joki',
                            'McGogoy Admin' => 'McGogoy Admin',
                        ])
                        ->required()
                        ->label('Role'),

                    Forms\Components\TextInput::make('password')
                        ->password()
                        ->dehydrateStateUsing(fn ($state) => filled($state) ? Hash::make($state) : null)
                        ->dehydrated(fn ($state) => filled($state))
                        ->required(fn (string $operation) => $operation === 'create')
                        ->label('Password')
                        ->helperText('Kosongkan jika tidak ingin mengubah password.'),
                ])->columns(2),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('nama')
                    ->searchable()
                    ->label('Nama'),

                Tables\Columns\TextColumn::make('email')
                    ->searchable()
                    ->label('Email'),

                Tables\Columns\TextColumn::make('role')
                    ->badge()
                    ->color(fn (string $state): string => match($state) {
                        'McGogoy Admin' => 'warning',
                        'Worker Joki'   => 'info',
                        default         => 'gray',
                    })
                    ->label('Role'),

                Tables\Columns\TextColumn::make('created_at')
                    ->dateTime('d/m/Y')
                    ->label('Bergabung'),
            ])
            ->defaultSort('created_at', 'desc')
            ->filters([
                Tables\Filters\SelectFilter::make('role')
                    ->options([
                        'Worker Joki'   => 'Worker Joki',
                        'McGogoy Admin' => 'McGogoy Admin',
                    ]),
            ])
            ->recordActions([
                \Filament\Actions\EditAction::make()->label('Edit'),
                \Filament\Actions\DeleteAction::make()->label('Hapus'),
            ])
            ->toolbarActions([
                \Filament\Actions\CreateAction::make()->label('Tambah Worker'),
            ]);
    }

    public static function canAccess(): bool
    {
        return auth()->check() && (auth()->user()->role === 'McGogoy Admin' || auth()->user()->hasRole('McGogoy Admin'));
    }

    public static function getEloquentQuery(): \Illuminate\Database\Eloquent\Builder
    {
        return parent::getEloquentQuery()
            ->whereIn('role', ['McGogoy Admin', 'Worker Joki']);
    }

    public static function getPages(): array
    {
        return [
            'index'  => Pages\ListWorkers::route('/'),
            'create' => Pages\CreateWorker::route('/create'),
            'edit'   => Pages\EditWorker::route('/{record}/edit'),
        ];
    }
}
