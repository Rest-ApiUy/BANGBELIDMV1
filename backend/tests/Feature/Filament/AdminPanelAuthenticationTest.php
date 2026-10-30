<?php

namespace Tests\Feature\Filament;

use App\Models\User;
use Filament\Panel;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminPanelAuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_superadmin_role_column_allows_access_to_admin_panel(): void
    {
        $user = User::factory()->create(['role' => 'Superadmin']);
        $panel = Panel::make()->id('admin');

        $this->assertTrue($user->canAccessPanel($panel));
    }

    public function test_regular_member_cannot_access_admin_panel(): void
    {
        $user = User::factory()->create(['role' => 'Member']);
        $panel = Panel::make()->id('admin');

        $this->assertFalse($user->canAccessPanel($panel));
    }
}
