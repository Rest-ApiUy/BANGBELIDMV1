<?php

namespace Tests\Feature\Api;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicDiagnosticRoutesTest extends TestCase
{
    use RefreshDatabase;

    public function test_database_diagnostic_routes_are_not_public(): void
    {
        $this->getJson('/api/db-info')->assertNotFound();
        $this->getJson('/api/test-db')->assertNotFound();
    }
}
