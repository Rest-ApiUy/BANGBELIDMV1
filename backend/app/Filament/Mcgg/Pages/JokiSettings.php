<?php

namespace App\Filament\Mcgg\Pages;

use App\Models\Setting;
use Filament\Pages\Page;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Actions\Action;
use Filament\Notifications\Notification;

class JokiSettings extends Page
{
    protected static ?string $navigationLabel = 'Joki Settings';
    protected static ?string $title = 'Pengaturan Joki McGogoy';
    protected static ?int $navigationSort = 4;

    public ?array $data = [];

    public function mount(): void
    {
        $this->form->fill([
            'wa_admin' => Setting::get('wa_admin', '6283800128505'),
            'wa_cs' => Setting::get('wa_cs', '6283800128505'),
            'worker_commission' => Setting::get('worker_commission', '70'),
            'payment_timeout' => Setting::get('payment_timeout', '30'),
        ]);
    }

    public function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\Section::make('WhatsApp Settings')
                    ->description('Nomor WhatsApp untuk customer service dan admin')
                    ->components([
                        Forms\Components\TextInput::make('wa_admin')
                            ->label('Nomor WhatsApp Admin')
                            ->placeholder('62838001xxxxx')
                            ->required()
                            ->helperText('Gunakan format 62 tanpa +'),
                        Forms\Components\TextInput::make('wa_cs')
                            ->label('Nomor WhatsApp Customer Service')
                            ->placeholder('62838001xxxxx')
                            ->required()
                            ->helperText('Gunakan format 62 tanpa +'),
                    ])->columns(2),

                Forms\Components\Section::make('Business Settings')
                    ->description('Konfigurasi komisi dan timeout pembayaran')
                    ->components([
                        Forms\Components\TextInput::make('worker_commission')
                            ->label('Komisi Worker (%)')
                            ->numeric()
                            ->minValue(1)
                            ->maxValue(100)
                            ->required()
                            ->helperText('Persentase komisi yang diterima worker dari profit'),
                        Forms\Components\TextInput::make('payment_timeout')
                            ->label('Batas Waktu Pembayaran (Menit)')
                            ->numeric()
                            ->minValue(5)
                            ->maxValue(1440)
                            ->required()
                            ->helperText('Berapa lama customer punya waktu untuk membayar pesanan'),
                    ])->columns(2),
            ])
            ->statePath('data')
            ->model($this::class);
    }

    public static function canAccess(): bool
    {
        return auth()->check() && auth()->user()->role === 'McGogoy Admin';
    }

    protected function getFormActions(): array
    {
        return [
            Action::make('save')
                ->label('Simpan Pengaturan')
                ->submit('save')
                ->color('success'),
        ];
    }

    public function save(): void
    {
        $data = $this->form->getState();

        Setting::set('wa_admin', $data['wa_admin']);
        Setting::set('wa_cs', $data['wa_cs']);
        Setting::set('worker_commission', $data['worker_commission']);
        Setting::set('payment_timeout', $data['payment_timeout']);

        Notification::make()
            ->title('Pengaturan berhasil disimpan!')
            ->success()
            ->send();
    }
}
