<?php

namespace App\Filament\Mcgg\Resources;

use App\Filament\Mcgg\Resources\JokiOrderResource\Pages;
use App\Models\JokiOrder;
use App\Models\User;
use App\Services\JokiRefundService;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\EditAction;
use Filament\Forms;
use Filament\Schemas\Schema;
use Filament\Resources\Resource;
use Filament\Support\Icons\Heroicon;
use Filament\Tables;
use Filament\Tables\Table;
use Filament\Notifications\Notification;
use Illuminate\Database\Eloquent\Model;

class JokiOrderResource extends Resource
{
    protected static ?string $model = JokiOrder::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedClipboardDocumentList;
    protected static ?string $navigationLabel = 'Pesanan Joki';
    protected static ?string $modelLabel = 'Pesanan Joki';
    protected static ?string $pluralModelLabel = 'Pesanan Joki';
    protected static ?int $navigationSort = 2;

    private static function isMcGogoyAdmin(): bool
    {
        $user = auth()->user();

        return (bool) ($user && ($user->role === 'McGogoy Admin' || $user->hasRole('McGogoy Admin')));
    }

    public static function canEdit(Model $record): bool
    {
        $user = auth()->user();
        if (! $user || ! parent::canEdit($record)) {
            return false;
        }

        return self::isMcGogoyAdmin() || ($user->role === 'Worker Joki' && $record->worker_id === $user->id);
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            \Filament\Schemas\Components\Section::make('Info Pesanan')
                ->components([
                    Forms\Components\TextInput::make('order_id')
                        ->disabled()
                        ->label('Invoice / Order ID'),

                    Forms\Components\TextInput::make('games')
                        ->disabled()
                        ->label('Game'),

                    Forms\Components\TextInput::make('produk')
                        ->disabled()
                        ->label('Paket Yang Dipesan'),

                    Forms\Components\TextInput::make('total_pembayaran')
                        ->disabled()
                        ->prefix('Rp')
                        ->label('Total Pembayaran'),
                ])->columns(2),

            \Filament\Schemas\Components\Section::make('Data Akun Customer (Rahasia)')
                ->components([
                    Forms\Components\TextInput::make('login_joki')
                        ->disabled()
                        ->label('Metode Login')
                        ->helperText('Moonton / Google / Facebook / TikTok'),

                    Forms\Components\TextInput::make('email_joki')
                        ->disabled()
                        ->label('Email / ID Game'),

                    Forms\Components\TextInput::make('password_joki')
                        ->disabled()
                        ->password()
                        ->revealable()
                        ->label('Password')
                        ->formatStateUsing(function ($state) {
                            try {
                                return \Illuminate\Support\Facades\Crypt::decryptString($state);
                            } catch (\Illuminate\Contracts\Encryption\DecryptException $e) {
                                return $state;
                            }
                        })
                        ->visible(fn (?JokiOrder $record) => auth()->user()->role === 'McGogoy Admin' || auth()->user()->hasRole('McGogoy Admin') || ($record && $record->worker_id === auth()->id())),

                    Forms\Components\Textarea::make('request_joki')
                        ->disabled()
                        ->rows(2)
                        ->label('Request / Catatan Customer')
                        ->columnSpanFull(),
                ])->columns(2),

            \Filament\Schemas\Components\Section::make('Penugasan & Progress')
                ->components([
                    Forms\Components\Select::make('worker_id')
                        ->options(
                            User::whereIn('role', ['McGogoy Admin', 'Worker Joki'])
                                ->pluck('nama', 'id')
                        )
                        ->searchable()
                        ->nullable()
                        ->disabled(fn () => ! self::isMcGogoyAdmin())
                        ->dehydrated(fn () => self::isMcGogoyAdmin())
                        ->label('Assign Ke Worker'),

                    Forms\Components\Select::make('status_pembelian')
                        ->dehydrated(false)
                        ->options([
                            'Pending' => 'Pending (Belum Dikerjakan)',
                            'Proses'  => 'Proses (Sedang Dikerjakan)',
                            'Sukses'  => 'Sukses (Selesai)',
                            'Gagal'   => 'Gagal',
                        ])
                        ->required()
                        ->disabled(fn () => ! self::isMcGogoyAdmin())
                        ->dehydrated(fn () => self::isMcGogoyAdmin())
                        ->label('Status Pengerjaan'),

                    Forms\Components\DateTimePicker::make('started_at')
                        ->disabled(fn () => ! self::isMcGogoyAdmin())
                        ->dehydrated(fn () => self::isMcGogoyAdmin())
                        ->label('Mulai Dikerjakan'),

                    Forms\Components\DateTimePicker::make('completed_at')
                        ->disabled(fn () => ! self::isMcGogoyAdmin())
                        ->dehydrated(fn () => self::isMcGogoyAdmin())
                        ->label('Selesai Dikerjakan'),

                    Forms\Components\FileUpload::make('screenshot_bukti')
                        ->image()
                        ->maxSize(5120)
                        ->directory('joki-bukti')
                        ->disabled(fn () => ! self::isMcGogoyAdmin())
                        ->dehydrated(fn () => self::isMcGogoyAdmin())
                        ->label('Screenshot Bukti Selesai')
                        ->columnSpanFull(),

                    Forms\Components\Textarea::make('catatan_worker')
                        ->rows(3)
                        ->label('Catatan Worker')
                        ->columnSpanFull(),
                ])->columns(2),

            \Filament\Schemas\Components\Section::make('Info Pembayaran')
                ->components([
                    Forms\Components\TextInput::make('status_pembayaran')
                        ->disabled()
                        ->label('Status Pembayaran'),

                    Forms\Components\TextInput::make('metode_pembayaran')
                        ->disabled()
                        ->label('Metode Bayar'),

                    Forms\Components\TextInput::make('nomor_whatsapp')
                        ->disabled()
                        ->label('No. WhatsApp Customer'),
                ])->columns(3),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('order_id')
                    ->searchable()
                    ->copyable()
                    ->label('Invoice'),

                Tables\Columns\TextColumn::make('produk')
                    ->searchable()
                    ->limit(30)
                    ->label('Paket'),

                Tables\Columns\TextColumn::make('nomor_whatsapp')
                    ->label('WhatsApp'),

                Tables\Columns\TextColumn::make('worker.nama')
                    ->default('Belum di-assign')
                    ->badge()
                    ->color('warning')
                    ->label('Worker'),

                Tables\Columns\TextColumn::make('status_pembayaran')
                    ->badge()
                    ->color(fn (string $state): string => match($state) {
                        'Unpaid'   => 'danger',
                        'Paid'     => 'success',
                        'Canceled' => 'gray',
                        default    => 'gray',
                    })
                    ->label('Bayar'),

                Tables\Columns\TextColumn::make('status_pembelian')
                    ->badge()
                    ->color(fn (string $state): string => match($state) {
                        'Pending' => 'gray',
                        'Proses'  => 'warning',
                        'Sukses'  => 'success',
                        'Gagal'   => 'danger',
                        default   => 'gray',
                    })
                    ->label('Status'),

                Tables\Columns\TextColumn::make('total_pembayaran')
                    ->money('IDR')
                    ->label('Total'),

                Tables\Columns\TextColumn::make('created_at')
                    ->dateTime('d/m/Y H:i')
                    ->sortable()
                    ->label('Tanggal'),
            ])
            ->defaultSort('created_at', 'desc')
            ->filters([
                Tables\Filters\SelectFilter::make('status_pembelian')
                    ->options([
                        'Pending' => 'Pending',
                        'Proses'  => 'Proses',
                        'Sukses'  => 'Sukses',
                        'Gagal'   => 'Gagal',
                    ])
                    ->label('Status Pengerjaan'),

                Tables\Filters\SelectFilter::make('status_pembayaran')
                    ->options([
                        'Unpaid'   => 'Belum Bayar',
                        'Paid'     => 'Sudah Bayar',
                        'Canceled' => 'Dibatalkan',
                    ])
                    ->label('Status Pembayaran'),

                Tables\Filters\SelectFilter::make('worker_id')
                    ->options(User::whereIn('role', ['McGogoy Admin', 'Worker Joki'])->pluck('nama', 'id'))
                    ->label('Filter Worker'),
            ])
            ->recordActions([
                Action::make('mark_paid')
                    ->icon(Heroicon::OutlinedBanknotes)
                    ->label('Konfirmasi Bayar')
                    ->color('success')
                    ->requiresConfirmation()
                    ->action(function (JokiOrder $record) {
                        $record->update([
                            'status_pembayaran' => 'Paid',
                            'status_pembelian'  => 'Pending',
                        ]);

                        (new \App\Services\JokiNotificationService())->send($record, 'Paid');

                        Notification::make()
                            ->title('Pembayaran dikonfirmasi!')
                            ->success()
                            ->send();
                    })
                    ->visible(fn (JokiOrder $record) => $record->status_pembayaran === 'Unpaid' && (auth()->user()->role === 'McGogoy Admin' || auth()->user()->hasRole('McGogoy Admin'))),

                Action::make('assign_worker')
                    ->icon(Heroicon::OutlinedUserPlus)
                    ->label('Assign Worker')
                    ->color('warning')
                    ->form([
                        Forms\Components\Select::make('worker_id')
                            ->label('Pilih Worker')
                            ->options(
                                User::whereIn('role', ['McGogoy Admin', 'Worker Joki'])->pluck('nama', 'id')
                            )
                            ->required(),
                    ])
                    ->action(function (JokiOrder $record, array $data) {
                        $komisiPersen = max(0, min(100, (float) \App\Models\Setting::get('worker_commission', 70)));
                        $komisi = round($record->keuntungan * ($komisiPersen / 100));
                        $record->update([
                            'worker_id'        => $data['worker_id'],
                            'status_pembelian' => 'Proses',
                            'komisi_worker'    => $komisi,
                            'started_at'       => now(),
                        ]);

                        (new \App\Services\JokiNotificationService())->send($record, 'Proses');

                        Notification::make()
                            ->title('Worker berhasil di-assign!')
                            ->success()
                            ->send();
                    })
                    ->visible(fn (JokiOrder $record) => $record->status_pembayaran === 'Paid' && $record->status_pembelian === 'Pending' && self::isMcGogoyAdmin()),

                Action::make('mark_done')
                    ->icon(Heroicon::OutlinedCheckCircle)
                    ->label('Tandai Selesai')
                    ->color('success')
                    ->form([
                        Forms\Components\FileUpload::make('screenshot_bukti')
                            ->image()
                            ->directory('joki-bukti')
                            ->label('Screenshot Bukti Selesai')
                            ->required(),
                        Forms\Components\Textarea::make('catatan_worker')
                            ->rows(3)
                            ->label('Catatan Worker')
                            ->nullable(),
                    ])
                    ->action(function (JokiOrder $record, array $data) {
                        abort_unless(
                            self::isMcGogoyAdmin() || (
                                auth()->user()?->role === 'Worker Joki'
                                && $record->worker_id === auth()->id()
                            ),
                            403
                        );

                        $record->update([
                            'status_pembelian' => 'Sukses',
                            'completed_at'     => now(),
                            'screenshot_bukti' => $data['screenshot_bukti'],
                            'catatan_worker'   => $data['catatan_worker'] ?? null,
                        ]);

                        (new \App\Services\JokiNotificationService())->send($record, 'Sukses');

                        Notification::make()
                            ->title('Pesanan ditandai selesai!')
                            ->success()
                            ->send();
                    })
                    ->visible(fn (JokiOrder $record) => $record->status_pembelian === 'Proses' && (
                        self::isMcGogoyAdmin() || (
                            auth()->user()?->role === 'Worker Joki'
                            && $record->worker_id === auth()->id()
                        )
                    )),

                Action::make('mark_failed')
                    ->icon(Heroicon::OutlinedXCircle)
                    ->label('Tandai Gagal')
                    ->color('danger')
                    ->requiresConfirmation()
                    ->modalHeading('Tandai Pesanan Sebagai Gagal')
                    ->modalDescription('Pesanan akan ditandai gagal dan customer akan menerima notifikasi WhatsApp.')
                    ->form([
                        Forms\Components\Textarea::make('catatan_worker')
                            ->rows(3)
                            ->label('Alasan Gagal')
                            ->required()
                            ->placeholder('Jelaskan mengapa pesanan tidak dapat diselesaikan...'),
                    ])
                    ->action(function (JokiOrder $record, array $data) {
                        $record->update([
                            'status_pembelian' => 'Gagal',
                            'status_pembayaran' => 'Canceled',
                            'completed_at'     => now(),
                            'catatan_worker'   => $data['catatan_worker'] ?? null,
                        ]);

                        (new \App\Services\JokiNotificationService())->send($record, 'Gagal');

                        Notification::make()
                            ->title('Pesanan ditandai gagal!')
                            ->warning()
                            ->send();
                    })
                    ->visible(fn (JokiOrder $record) => in_array($record->status_pembelian, ['Pending', 'Proses']) && (auth()->user()->role === 'McGogoy Admin' || auth()->user()->hasRole('McGogoy Admin'))),

                Action::make('mark_refund')
                    ->icon(Heroicon::OutlinedArrowUturnLeft)
                    ->label('Proses Refund')
                    ->color('info')
                    ->requiresConfirmation()
                    ->modalHeading('Proses Refund Pesanan')
                    ->modalDescription('Dana akan dikembalikan ke customer sesuai metode pembayaran.')
                    ->action(function (JokiOrder $record) {
                        $refunded = app(JokiRefundService::class)->refund($record);
                        if (false) {
                            $record->user->increment('balance', $record->total_pembayaran);
                            
                            \App\Models\Transaction::create([
                                'user_id'        => $record->user->id,
                                'type'           => 'refund',
                                'amount'         => $record->total_pembayaran,
                                'balance_before' => $record->user->balance - $record->total_pembayaran,
                                'balance_after'  => $record->user->balance,
                                'reference_id'   => $record->order_id,
                                'description'    => 'Refund Joki MCGG - ' . $record->produk,
                            ]);
                        }

                        $record->update([
                            'status_refund' => $record->status_refund === 'Refunded'
                                ? 'Refunded'
                                : ($refunded ? 'Refunded' : 'Pending'),
                        ]);

                        Notification::make()
                            ->title('Refund berhasil diproses!')
                            ->success()
                            ->send();
                    })
                    ->visible(fn (JokiOrder $record) => $record->status_pembelian === 'Gagal' && (auth()->user()->role === 'McGogoy Admin' || auth()->user()->hasRole('McGogoy Admin'))),

                EditAction::make()->label('Detail'),
            ])
            ->toolbarActions([
                BulkActionGroup::make([]),
                Action::make('export')
                    ->icon(Heroicon::OutlinedArrowDownTray)
                    ->label('Export CSV')
                    ->color('info')
                    ->action(function () {
                        $orders = JokiOrder::with(['user', 'jokiPackage', 'worker'])
                            ->get();
                        
                        $csv = "Invoice,Paket,Game,Customer,WA,Worker,Status Bayar,Status,Total,Tanggal\n";
                        foreach ($orders as $order) {
                            $csv .= implode(',', [
                                $order->order_id,
                                $order->produk,
                                $order->games,
                                $order->user?->nama ?? 'Guest',
                                $order->nomor_whatsapp,
                                $order->worker?->nama ?? '-',
                                $order->status_pembayaran,
                                $order->status_pembelian,
                                $order->total_pembayaran,
                                $order->created_at->format('Y-m-d H:i'),
                            ]) . "\n";
                        }
                        
                        return response()->streamDownload(function () use ($csv) {
                            echo $csv;
                        }, 'joki-orders-' . now()->format('Y-m-d-His') . '.csv');
                    }),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListJokiOrders::route('/'),
            'edit'  => Pages\EditJokiOrder::route('/{record}/edit'),
        ];
    }

    public static function getEloquentQuery(): \Illuminate\Database\Eloquent\Builder
    {
        $query = parent::getEloquentQuery();
        
        $user = auth()->user();
        if ($user->role === 'Worker Joki' || $user->hasRole('Worker Joki')) {
            $query->where('worker_id', $user->id);
        }

        return $query;
    }
}
