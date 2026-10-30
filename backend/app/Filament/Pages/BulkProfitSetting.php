<?php

namespace App\Filament\Pages;

use Filament\Pages\Page;
use Filament\Forms\Concerns\InteractsWithForms;
use Filament\Forms\Contracts\HasForms;
use Filament\Schemas\Schema;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Components\Section;
use App\Models\Category;
use App\Models\Product;
use Filament\Notifications\Notification;

class BulkProfitSetting extends Page implements HasForms
{
    use InteractsWithForms;

    protected static \BackedEnum|string|null $navigationIcon = 'heroicon-o-adjustments-horizontal';
    protected static string|\UnitEnum|null $navigationGroup = 'Keuangan';
    protected static ?string $title = 'Bulk Profit Setting';
    protected static ?string $slug = 'bulk-profit-setting';
    protected static ?int $navigationSort = 3;
    protected string $view = 'filament.pages.bulk-profit-setting';

    public ?array $data = [];

    public function mount(): void
    {
        $this->form->fill();
    }

    public function form(Schema $form): Schema
    {
        return $form
            ->schema([
                Section::make('Setting Profit Massal')
                    ->description('Atur keuntungan untuk produk berdasarkan Kategori atau Game tertentu sekaligus.')
                    ->schema([
                        Select::make('target_tipe')
                            ->label('Target Pengaturan')
                            ->options([
                                'kategori' => 'Berdasarkan Kategori',
                                'game' => 'Berdasarkan Game / Brand',
                            ])
                            ->required()
                            ->reactive()
                            ->default('kategori'),
                        Select::make('kategori')
                            ->label('Pilih Kategori')
                            ->options(Category::pluck('nama', 'nama'))
                            ->searchable()
                            ->required(fn (\Filament\Schemas\Components\Utilities\Get $get) => $get('target_tipe') === 'kategori')
                            ->visible(fn (\Filament\Schemas\Components\Utilities\Get $get) => $get('target_tipe') === 'kategori'),
                        Select::make('brand')
                            ->label('Pilih Game / Brand')
                            ->options(\App\Models\Game::pluck('nama', 'brand'))
                            ->searchable()
                            ->required(fn (\Filament\Schemas\Components\Utilities\Get $get) => $get('target_tipe') === 'game')
                            ->visible(fn (\Filament\Schemas\Components\Utilities\Get $get) => $get('target_tipe') === 'game'),
                        Select::make('tipe_profit')
                            ->label('Tipe Profit')
                            ->options([
                                'persentase' => 'Persentase (%)',
                                'nominal' => 'Nominal Tetap (Rp)',
                            ])
                            ->required()
                            ->default('persentase'),
                        TextInput::make('margin_guest')
                            ->label('Profit Guest/Reguler')
                            ->numeric()
                            ->required(),
                        TextInput::make('margin_basic')
                            ->label('Profit Member Basic')
                            ->numeric()
                            ->required(),
                        TextInput::make('margin_gold')
                            ->label('Profit Member Gold')
                            ->numeric()
                            ->required(),
                        TextInput::make('margin_platinum')
                            ->label('Profit Member Platinum')
                            ->numeric()
                            ->required(),
                    ])
                    ->columns(2),
            ])
            ->statePath('data');
    }

    public function submit(): void
    {
        $data = $this->form->getState();

        $targetTipe = $data['target_tipe'];
        $kategori = $data['kategori'] ?? null;
        $brand = $data['brand'] ?? null;
        
        $tipeProfit = $data['tipe_profit']; // 'persentase' or 'nominal'
        $marginGuest = (float) $data['margin_guest'];
        $marginBasic = (float) $data['margin_basic'];
        $marginGold = (float) $data['margin_gold'];
        $marginPlatinum = (float) $data['margin_platinum'];

        if ($targetTipe === 'game' && $brand) {
            $products = Product::where('brand', $brand)->get();
            $targetName = "Game: " . $brand;
        } else {
            $products = Product::where('kategori', $kategori)->get();
            $targetName = "Kategori: " . $kategori;
        }

        if ($products->isEmpty()) {
            Notification::make()
                ->title('Gagal')
                ->body('Tidak ada produk untuk target tersebut.')
                ->danger()
                ->send();
            return;
        }

        $updatedCount = 0;
        foreach ($products as $product) {
            $hp = (float) $product->harga_provider;

            if ($tipeProfit === 'persentase') {
                $untungGuest = round($hp * ($marginGuest / 100));
                $untungBasic = round($hp * ($marginBasic / 100));
                $untungGold = round($hp * ($marginGold / 100));
                $untungPlatinum = round($hp * ($marginPlatinum / 100));
            } else {
                $untungGuest = $marginGuest;
                $untungBasic = $marginBasic;
                $untungGold = $marginGold;
                $untungPlatinum = $marginPlatinum;
            }

            $product->update([
                'keuntungan' => $untungGuest,
                'keuntungan_basic' => $untungBasic,
                'keuntungan_gold' => $untungGold,
                'keuntungan_platinum' => $untungPlatinum,
                
                'harga_jual' => $hp + $untungGuest,
                'harga_basic' => $hp + $untungBasic,
                'harga_gold' => $hp + $untungGold,
                'harga_platinum' => $hp + $untungPlatinum,
            ]);

            $updatedCount++;
        }

        Notification::make()
            ->title('Berhasil')
            ->body("Profit untuk {$updatedCount} produk di {$targetName} telah diupdate.")
            ->success()
            ->send();
            
        $this->form->fill();
    }
}
