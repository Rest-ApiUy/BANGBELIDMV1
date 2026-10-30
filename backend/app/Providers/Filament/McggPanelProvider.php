<?php

namespace App\Providers\Filament;

use Filament\Http\Middleware\Authenticate;
use Filament\Http\Middleware\AuthenticateSession;
use Filament\Http\Middleware\DisableBladeIconComponents;
use Filament\Http\Middleware\DispatchServingFilamentEvent;
use Filament\Pages\Dashboard;
use Filament\Panel;
use Filament\PanelProvider;
use Filament\Support\Colors\Color;
use Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse;
use Illuminate\Cookie\Middleware\EncryptCookies;
use Illuminate\Foundation\Http\Middleware\VerifyCsrfToken;
use Illuminate\Routing\Middleware\SubstituteBindings;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\View\Middleware\ShareErrorsFromSession;

class McggPanelProvider extends PanelProvider
{
    public function panel(Panel $panel): Panel
    {
        return $panel
            ->id('mcgg')
            ->path('mcgg')
            ->login()
            ->brandName('McGogoy Admin')
            ->brandLogo(null)
            ->colors([
                'primary' => Color::hex('#7C5DFA'), // Magic Purple McGogoy
                'gray'    => Color::Stone,
            ])
            ->darkMode(true)
            ->sidebarCollapsibleOnDesktop()
            ->discoverResources(
                in: app_path('Filament/Mcgg/Resources'),
                for: 'App\\Filament\\Mcgg\\Resources'
            )
            ->discoverPages(
                in: app_path('Filament/Mcgg/Pages'),
                for: 'App\\Filament\\Mcgg\\Pages'
            )
            ->pages([
                Dashboard::class,
            ])
            ->discoverWidgets(
                in: app_path('Filament/Mcgg/Widgets'),
                for: 'App\\Filament\\Mcgg\\Widgets'
            )
            ->widgets([
                \App\Filament\Mcgg\Widgets\JokiStatsWidget::class,
                \App\Filament\Mcgg\Widgets\JokiOrderChartWidget::class,
                \App\Filament\Mcgg\Widgets\WorkerLeaderboardWidget::class,
            ])
            ->middleware([
                EncryptCookies::class,
                AddQueuedCookiesToResponse::class,
                StartSession::class,
                AuthenticateSession::class,
                ShareErrorsFromSession::class,
                VerifyCsrfToken::class,
                SubstituteBindings::class,
                DisableBladeIconComponents::class,
                DispatchServingFilamentEvent::class,
            ])
            ->authMiddleware([
                Authenticate::class,
            ])
            ->authGuard('web')
            // Hanya user dengan role 'McGogoy Admin' atau 'Worker Joki' yang bisa akses
            ->authGuard('web');
    }
}
