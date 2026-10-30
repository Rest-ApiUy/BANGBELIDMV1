<?php

namespace App\Filament\Pages;

use Filament\Pages\Page;
use Filament\Forms\Concerns\InteractsWithForms;
use Filament\Forms\Contracts\HasForms;
use Filament\Schemas\Schema;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Section;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Toggle;
use Filament\Forms\Components\RichEditor;
use Filament\Forms\Components\Placeholder;
use App\Models\Setting;
use Filament\Notifications\Notification;

class WebsiteSettings extends Page implements HasForms
{
    use InteractsWithForms;

    protected static \BackedEnum|string|null $navigationIcon = 'heroicon-o-cog-8-tooth';
    protected static string|\UnitEnum|null $navigationGroup = 'Pengaturan';
    protected static ?string $title = 'Pengaturan Website';
    protected static ?int $navigationSort = 1;
    protected string $view = 'filament.pages.website-settings';

    public ?array $data = [];

    public function mount(): void
    {
        $settings = Setting::pluck('value', 'key')->toArray();
        $this->form->fill($settings);
    }

    public function form(Schema $form): Schema
    {
        return $form
            ->schema([
                Tabs::make('Settings')
                    ->tabs([

                        // ── Tab 1: Detail Toko ─────────────────────────────
                        Tabs\Tab::make('Detail Toko')
                            ->icon('heroicon-o-building-storefront')
                            ->schema([
                                Section::make('Identitas Toko')
                                    ->description('Nama dan aset visual utama toko Anda.')
                                    ->icon('heroicon-o-identification')
                                    ->schema([
                                        TextInput::make('nama_toko')
                                            ->label('Nama Toko')
                                            ->required()
                                            ->placeholder('contoh: BangBeliDM')
                                            ->columnSpanFull(),
                                    ]),

                                Section::make('Aset Visual')
                                    ->description('Logo, favicon, dan banner yang ditampilkan di halaman publik.')
                                    ->icon('heroicon-o-photo')
                                    ->schema([
                                        FileUpload::make('logo_toko')
                                            ->label('Logo Toko')
                                            ->helperText('Rekomendasi: PNG transparan, min 200×200px')
                                            ->image()
                                            ->disk('public')
                                            ->directory('settings')
                                            ->imagePreviewHeight('80')
                                            ->columnSpan(1),

                                        FileUpload::make('favicon_toko')
                                            ->label('Favicon')
                                            ->helperText('Format ICO/PNG, 32×32px')
                                            ->image()
                                            ->disk('public')
                                            ->directory('settings')
                                            ->imagePreviewHeight('80')
                                            ->columnSpan(1),

                                        FileUpload::make('banner_toko')
                                            ->label('Banner Utama')
                                            ->helperText('Rekomendasi: 1200×400px, JPG/PNG')
                                            ->image()
                                            ->disk('public')
                                            ->directory('settings')
                                            ->imagePreviewHeight('100')
                                            ->columnSpanFull(),
                                    ])->columns(2),
                            ]),

                        // ── Tab 2: Informasi Kontak ────────────────────────
                        Tabs\Tab::make('Kontak')
                            ->icon('heroicon-o-phone')
                            ->schema([
                                Section::make('Email & Sosial Media')
                                    ->description('Informasi kontak dan sosial media yang ditampilkan kepada pelanggan.')
                                    ->icon('heroicon-o-at-symbol')
                                    ->schema([
                                        TextInput::make('email_toko')
                                            ->label('Email Support')
                                            ->email()
                                            ->prefix('✉')
                                            ->placeholder('admin@bangbelidm.com')
                                            ->columnSpanFull(),

                                        TextInput::make('wa_admin')
                                            ->label('WhatsApp Admin')
                                            ->prefix('+62')
                                            ->placeholder('8xxxxxxxxxx')
                                            ->columnSpan(1),

                                        TextInput::make('wa_cs')
                                            ->label('WhatsApp CS')
                                            ->prefix('+62')
                                            ->placeholder('8xxxxxxxxxx')
                                            ->columnSpan(1),

                                        TextInput::make('instagram')
                                            ->label('Instagram')
                                            ->prefix('instagram.com/')
                                            ->placeholder('bangbelidm')
                                            ->columnSpan(1),

                                        TextInput::make('tiktok')
                                            ->label('TikTok')
                                            ->prefix('tiktok.com/@')
                                            ->placeholder('bangbelidm')
                                            ->columnSpan(1),
                                    ])->columns(2),
                            ]),

                        // ── Tab 3: Sistem ─────────────────────────────────
                        Tabs\Tab::make('Sistem')
                            ->icon('heroicon-o-cpu-chip')
                            ->schema([
                                Section::make('Status Operasional')
                                    ->description('Kendalikan akses publik ke halaman toko.')
                                    ->icon('heroicon-o-server')
                                    ->schema([
                                        Toggle::make('maintenance_mode')
                                            ->label('Mode Maintenance')
                                            ->helperText('Jika diaktifkan, halaman publik akan ditutup dan menampilkan halaman perbaikan. Hanya admin yang bisa mengakses.')
                                            ->onColor('danger')
                                            ->offColor('success')
                                            ->columnSpanFull(),
                                    ]),
                            ]),

                        // ── Tab 4: Pengumuman ─────────────────────────────
                        Tabs\Tab::make('Pengumuman')
                            ->icon('heroicon-o-megaphone')
                            ->schema([
                                Section::make('Popup Pengumuman')
                                    ->description('Tampilkan pesan penting kepada pengunjung saat membuka toko.')
                                    ->icon('heroicon-o-chat-bubble-left-right')
                                    ->schema([
                                        Toggle::make('announcement_active')
                                            ->label('Aktifkan Pengumuman Popup')
                                            ->columnSpanFull(),

                                        TextInput::make('announcement_title')
                                            ->label('Judul Pengumuman')
                                            ->placeholder('Informasi penting...')
                                            ->columnSpanFull(),

                                        RichEditor::make('announcement_content')
                                            ->label('Isi Pengumuman')
                                            ->toolbarButtons(['bold', 'italic', 'bulletList', 'orderedList', 'link'])
                                            ->columnSpanFull(),

                                        FileUpload::make('announcement_image')
                                            ->label('Gambar Pengumuman (Opsional)')
                                            ->helperText('Rekomendasi: 800×400px')
                                            ->image()
                                            ->disk('public')
                                            ->directory('settings')
                                            ->imagePreviewHeight('100')
                                            ->columnSpanFull(),
                                    ]),
                            ]),

                    ])
                    ->columnSpanFull()
            ])
            ->statePath('data');
    }

    public function submit(): void
    {
        $data = $this->form->getState();
        foreach ($data as $key => $value) {
            Setting::set($key, $value);
        }

        Notification::make()
            ->title('Pengaturan disimpan')
            ->body('Semua perubahan berhasil diterapkan.')
            ->success()
            ->send();
    }
}
