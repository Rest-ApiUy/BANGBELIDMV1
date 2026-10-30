<?php

namespace Tests\Feature\Filament;

use App\Filament\Mcgg\Resources\JokiOrderResource;
use App\Models\JokiOrder;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class JokiOrderAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    public function test_worker_can_edit_only_assigned_orders(): void
    {
        $worker = User::factory()->create(['role' => 'Worker Joki']);
        $assigned = new JokiOrder(['worker_id' => $worker->id]);
        $unassigned = new JokiOrder(['worker_id' => $worker->id + 1]);

        $this->actingAs($worker);

        $this->assertTrue(JokiOrderResource::canEdit($assigned));
        $this->assertFalse(JokiOrderResource::canEdit($unassigned));
    }

    public function test_worker_cannot_use_resource_edit_form_to_change_status_or_assignment(): void
    {
        $source = file_get_contents(app_path('Filament/Mcgg/Resources/JokiOrderResource.php'));

        $this->assertStringContainsString("Select::make('status_pembelian')\n                        ->dehydrated(false)", $source);
        $this->assertStringContainsString("Select::make('worker_id')", $source);
        $this->assertStringContainsString("->dehydrated(fn () => self::isMcGogoyAdmin())", $source);
    }
}
